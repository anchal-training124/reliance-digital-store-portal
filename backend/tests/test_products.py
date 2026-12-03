import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models import Product
from app.services import product_service

client = TestClient(app)


@pytest.fixture
def scenario_products(monkeypatch):
    products = [
        Product(
            id=201,
            name="Wireless Headphones",
            category="Audio",
            price=2499,
            stock_quantity=5,
        ),
        Product(
            id=202,
            name="4K Television",
            category="Televisions",
            price=42999,
            stock_quantity=6,
        ),
        Product(
            id=203,
            name="Inactive Speaker",
            category="Audio",
            price=999,
            stock_quantity=0,
            active=False,
        ),
        Product(
            id=204,
            name="Front Load Washing Machine",
            category="Appliances",
            price=31990,
            stock_quantity=0,
        ),
    ]
    monkeypatch.setattr(product_service, "_PRODUCTS", products)
    return products


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_products():
    response = client.get("/api/products")
    assert response.status_code == 200
    assert len(response.json()) == 4


def test_list_products_filters_inactive_products(scenario_products):
    response = client.get("/api/products")

    assert response.status_code == 200
    assert {product["id"] for product in response.json()} == {201, 202, 204}
    assert all(product["active"] for product in response.json())


def test_frontend_port_5180_is_allowed_by_cors():
    response = client.get(
        "/api/products",
        headers={"Origin": "http://127.0.0.1:5180"},
    )
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:5180"


def test_search_products():
    response = client.get("/api/products?search=headphones")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == 102


@pytest.mark.parametrize("search_term", ["wireless", " WIRELESS "])
def test_search_products_is_case_insensitive_and_trims_whitespace(
    scenario_products, search_term
):
    response = client.get("/api/products", params={"search": search_term})

    assert response.status_code == 200
    assert [product["id"] for product in response.json()] == [201]


def test_search_products_returns_empty_list_when_no_product_matches(scenario_products):
    response = client.get("/api/products", params={"search": "camera"})

    assert response.status_code == 200
    assert response.json() == []


def test_product_details_returns_existing_product(scenario_products):
    response = client.get("/api/products/201")

    assert response.status_code == 200
    assert response.json() == {
        "id": 201,
        "name": "Wireless Headphones",
        "category": "Audio",
        "price": 2499.0,
        "stock_quantity": 5,
        "active": True,
    }


def test_product_not_found():
    response = client.get("/api/products/999")
    assert response.status_code == 404


def test_low_stock_products():
    response = client.get("/api/products/low-stock?threshold=5")
    assert response.status_code == 200
    assert {item["id"] for item in response.json()} == {102, 103}


def test_low_stock_default_threshold_includes_boundary_and_active_products(
    scenario_products,
):
    response = client.get("/api/products/low-stock")

    assert response.status_code == 200
    assert {product["id"] for product in response.json()} == {201, 204}
    assert all(product["active"] for product in response.json())


def test_low_stock_products_at_zero_threshold():
    response = client.get("/api/products/low-stock?threshold=0")
    assert response.status_code == 200
    assert {item["id"] for item in response.json()} == {103}


def test_low_stock_products_rejects_negative_threshold():
    response = client.get("/api/products/low-stock?threshold=-1")
    assert response.status_code == 422


def test_update_product_stock_returns_updated_product_and_updates_views(monkeypatch):
    monkeypatch.setattr(
        product_service,
        "_PRODUCTS",
        [
            Product(
                id=101,
                name="Test Television",
                category="Televisions",
                price=1000,
                stock_quantity=12,
            )
        ],
    )

    response = client.put(
        "/api/products/101/stock",
        json={"stock_quantity": 0},
    )

    assert response.status_code == 200
    assert response.json()["stock_quantity"] == 0
    assert client.get("/api/products/101").json()["stock_quantity"] == 0
    assert client.get("/api/products").json()[0]["stock_quantity"] == 0
    low_stock_response = client.get("/api/products/low-stock?threshold=0")
    assert [product["id"] for product in low_stock_response.json()] == [101]


@pytest.mark.parametrize("stock_quantity", [-1, 1.5, 1.0, "4", True, None])
def test_update_product_stock_rejects_invalid_quantities(stock_quantity):
    response = client.put(
        "/api/products/101/stock",
        json={"stock_quantity": stock_quantity},
    )

    assert response.status_code == 422


def test_update_product_stock_returns_404_for_missing_product():
    response = client.put(
        "/api/products/999/stock",
        json={"stock_quantity": 10},
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Product not found"}

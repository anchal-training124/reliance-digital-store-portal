const API_BASE_URL = "http://127.0.0.1:8001";

export async function fetchProducts(searchTerm = "") {
  const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/products${query}`);
  if (!response.ok) {
    throw new Error("Unable to load products");
  }
  return response.json();
}

export async function fetchLowStockProducts(threshold = 5) {
  const response = await fetch(
    `${API_BASE_URL}/api/products/low-stock?threshold=${encodeURIComponent(threshold)}`
  );
  if (!response.ok) {
    throw new Error("Unable to load low-stock products");
  }
  return response.json();
}

export async function updateProductStock(productId, stockQuantity) {
  const response = await fetch(`${API_BASE_URL}/api/products/${productId}/stock`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock_quantity: stockQuantity }),
  });

  if (response.status === 404) {
    throw new Error("This product could not be found. Refresh the product list and try again.");
  }
  if (response.status === 422) {
    throw new Error("Enter a whole-number stock quantity of 0 or more.");
  }
  if (!response.ok) {
    throw new Error("Unable to update stock. Please try again.");
  }

  return response.json();
}

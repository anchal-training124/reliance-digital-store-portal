import React, { useEffect, useState } from "react";
import {
  fetchLowStockProducts,
  fetchProducts,
  updateProductStock,
} from "./api.js";

export default function App() {
  const [products, setProducts] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [stockUpdateErrors, setStockUpdateErrors] = useState({});
  const [updatingProductIds, setUpdatingProductIds] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [threshold, setThreshold] = useState("5");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        let result;
        if (lowStockOnly) {
          const numericThreshold = Number(threshold);
          if (threshold.trim() === "" || !Number.isInteger(numericThreshold) || numericThreshold < 0) {
            throw new Error("Enter a whole-number stock threshold of 0 or more.");
          }
          result = await fetchLowStockProducts(numericThreshold);
          const term = searchTerm.trim().toLowerCase();
          if (term) {
            result = result.filter((product) => product.name.toLowerCase().includes(term));
          }
        } else {
          result = await fetchProducts(searchTerm);
        }
        if (isMounted) {
          setProducts(result);
          setStockDrafts(
            Object.fromEntries(
              result.map((product) => [product.id, String(product.stock_quantity)])
            )
          );
          setErrorMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [lowStockOnly, searchTerm, threshold]);

  async function handleStockUpdate(product) {
    const stockDraft = stockDrafts[product.id] ?? String(product.stock_quantity);
    const numericStock = Number(stockDraft);
    if (
      stockDraft.trim() === "" ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      setStockUpdateErrors((currentErrors) => ({
        ...currentErrors,
        [product.id]: "Enter a whole-number stock quantity of 0 or more.",
      }));
      return;
    }

    setUpdatingProductIds((currentIds) => ({ ...currentIds, [product.id]: true }));
    setStockUpdateErrors((currentErrors) => ({ ...currentErrors, [product.id]: "" }));
    try {
      const updatedProduct = await updateProductStock(product.id, numericStock);
      setProducts((currentProducts) =>
        currentProducts.flatMap((currentProduct) => {
          if (currentProduct.id !== updatedProduct.id) {
            return [currentProduct];
          }
          if (lowStockOnly && updatedProduct.stock_quantity > Number(threshold)) {
            return [];
          }
          return [updatedProduct];
        })
      );
      setStockDrafts((currentDrafts) => ({
        ...currentDrafts,
        [product.id]: String(updatedProduct.stock_quantity),
      }));
    } catch (error) {
      setStockUpdateErrors((currentErrors) => ({
        ...currentErrors,
        [product.id]:
          error instanceof TypeError
            ? "Unable to reach the inventory service. Check the connection and try again."
            : error instanceof Error
              ? error.message
              : "Unable to update stock. Please try again.",
      }));
    } finally {
      setUpdatingProductIds((currentIds) => ({ ...currentIds, [product.id]: false }));
    }
  }

  function handleStockDraftChange(productId, value) {
    setStockDrafts((currentDrafts) => ({ ...currentDrafts, [productId]: value }));
    setStockUpdateErrors((currentErrors) => ({ ...currentErrors, [productId]: "" }));
  }

  return (
    <main style={{ fontFamily: "Arial, sans-serif", margin: "2rem auto", maxWidth: 900, padding: "0 1rem" }}>
      <h1>Reliance Digital – Store Operations</h1>
      <p>Product catalogue and inventory overview</p>
      <p><a href="/calculator">Open Calculator</a></p>

      <div role="group" aria-label="Product view" style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button type="button" aria-pressed={!lowStockOnly} onClick={() => setLowStockOnly(false)}>
          All products
        </button>
        <button type="button" aria-pressed={lowStockOnly} onClick={() => setLowStockOnly(true)}>
          Low stock
        </button>
      </div>

      {lowStockOnly && (
        <div style={{ marginBottom: "1rem" }}>
          <label htmlFor="stock-threshold">Low-stock threshold</label>
          <input
            id="stock-threshold"
            type="number"
            min="0"
            step="1"
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
            style={{ display: "block", marginTop: "0.5rem", padding: "0.6rem", width: "min(100%, 360px)" }}
          />
        </div>
      )}

      <label htmlFor="product-search">Search products</label>
      <input
        id="product-search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search by product name"
        style={{ display: "block", margin: "0.5rem 0 1.5rem", padding: "0.6rem", width: "min(100%, 360px)" }}
      />

      {isLoading && <p>Loading products...</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}

      {!isLoading && !errorMessage && products.length > 0 && (
        <>
          {lowStockOnly && <h2>Products with stock at or below {threshold}</h2>}
          <table cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th align="left">Product</th>
                <th align="left">Category</th>
                <th align="right">Price (INR)</th>
                <th align="right">Available stock</th>
                <th align="left">Update stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} style={{ borderTop: "1px solid #ddd" }}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td align="right">{product.price.toLocaleString("en-IN")}</td>
                  <td
                    align="right"
                    style={lowStockOnly ? { color: "#b42318", fontWeight: "bold" } : undefined}
                  >
                    {product.stock_quantity}
                  </td>
                  <td>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        aria-label={`New stock quantity for ${product.name}`}
                        value={stockDrafts[product.id] ?? String(product.stock_quantity)}
                        onChange={(event) =>
                          handleStockDraftChange(product.id, event.target.value)
                        }
                        style={{ padding: "0.5rem", width: "7rem" }}
                      />
                      <button
                        type="button"
                        disabled={updatingProductIds[product.id]}
                        onClick={() => handleStockUpdate(product)}
                      >
                        {updatingProductIds[product.id] ? "Saving..." : "Save"}
                      </button>
                    </div>
                    {stockUpdateErrors[product.id] && (
                      <p role="alert">{stockUpdateErrors[product.id]}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {!isLoading && !errorMessage && products.length === 0 && (
        <p>{lowStockOnly ? "No low-stock products found." : "No products found."}</p>
      )}

    </main>
  );
}

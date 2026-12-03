import React, { useEffect, useState } from "react";
import { fetchLowStockProducts, fetchProducts } from "./api.js";

export default function App() {
  const [products, setProducts] = useState([]);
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

  return (
    <main style={{ fontFamily: "Arial, sans-serif", margin: "2rem auto", maxWidth: 900, padding: "0 1rem" }}>
      <h1>Reliance Digital – Store Operations</h1>
      <p>Product catalogue and inventory overview</p>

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
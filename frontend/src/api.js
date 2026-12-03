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
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import Calculator from "./Calculator.jsx";

const routePath = window.location.pathname.replace(/\/+$/, "") || "/";
const isCalculatorPage = routePath === "/calculator";
const Page = isCalculatorPage ? Calculator : App;
document.title = isCalculatorPage
  ? "Calculator | Reliance Digital Store Tools"
  : "Reliance Digital Store Portal";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
);

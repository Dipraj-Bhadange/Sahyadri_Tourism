/**
 * Entry point — mounts the React app into #root in /index.html.
 * What it does: loads the global stylesheet (styles.css) and renders <App />.
 * How to change: swap styles.css or wrap <App /> with global providers here.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

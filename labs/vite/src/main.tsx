import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import DesignsPage from "./pages/DesignsPage";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DesignsPage />
  </StrictMode>,
);

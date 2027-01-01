import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import Onboarding from "./Onboarding";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
    <Onboarding />
  </React.StrictMode>
);

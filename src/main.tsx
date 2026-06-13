import { App } from "./App";
import { GoldRushProvider } from "./context/GoldRushContext";
import "./style.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

createRoot(document.getElementById("app")!).render(
    <StrictMode>
        <GoldRushProvider>
            <App />
        </GoldRushProvider>
    </StrictMode>
);

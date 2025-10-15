import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// 전역 스타일이 있다면 여기서 import
import "./index.css";
import "./App.css";

const container = document.getElementById("root");
createRoot(container).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
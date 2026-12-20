import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import "./styles/index.css";

// HashRouter is used so the built site works on ANY static host
// (GitHub Pages, Netlify, cPanel) with no server-side rewrite rules —
// deep links like #/team/aisha-rahman and page refreshes always resolve.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);

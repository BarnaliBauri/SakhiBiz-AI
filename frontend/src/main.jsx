
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

import "./index.css";
import "./App.css";

// Register SakhiBiz PWA service worker.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration =
        await navigator.serviceWorker.register("/sw.js");

      console.info(
        "SakhiBiz service worker registered successfully:",
        registration.scope
      );
    } catch (error) {
      console.error(
        "SakhiBiz service worker registration failed:",
        error
      );
    }
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
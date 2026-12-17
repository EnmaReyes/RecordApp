import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./App.css";
import App from "./App";
import { CurrencyProvider } from "./context/CurrencyProvider";
import { GoogleOAuthProvider } from "@react-oauth/google";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { validateEnv } from "./config/env.js";

validateEnv();

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <CurrencyProvider>
            <App />
          </CurrencyProvider>
        </GoogleOAuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);

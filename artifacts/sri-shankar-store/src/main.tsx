import { createRoot } from "react-dom/client";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

const AUTH_TOKEN_KEY = "sri_shankar_auth_token";
const SESSION_KEY = "sri_shankar_session_id";

setAuthTokenGetter(() => localStorage.getItem(AUTH_TOKEN_KEY));

const originalFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : (input as Request).url;
  if (url.includes("/api/cart") || url.includes("/api/wishlist")) {
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (sessionId) {
      const urlObj = new URL(url, window.location.origin);
      if (!urlObj.searchParams.has("sessionId")) {
        urlObj.searchParams.set("sessionId", sessionId);
      }
      if (typeof input === "string") {
        input = urlObj.pathname + urlObj.search;
      } else if (input instanceof URL) {
        input = urlObj;
      }
    }
  }
  return originalFetch(input, init);
};

createRoot(document.getElementById("root")!).render(<App />);

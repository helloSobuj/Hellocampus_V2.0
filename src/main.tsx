import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource/tiro-bangla/bengali.css";
import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/bold";
import "./shared/base.css";
import "./style.css";
import Dashboard from "./platform/Dashboard";

if (Capacitor.isNativePlatform()) {
  App.addListener("backButton", ({ canGoBack }) => {
    if (document.querySelector("[role=dialog],[role=menu]")) {
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
    } else if (canGoBack) window.history.back();
    else if (scrollY > 0) window.scrollTo(0, 0);
    else App.minimizeApp();
  });
}
const client = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, networkMode: "always" } },
});
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <Dashboard />
  </QueryClientProvider>,
);

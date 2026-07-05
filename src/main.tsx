import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { setSessionExpiredHandler } from "@/lib/http";
import { AppProviders } from "@/providers";
import { router } from "@/router";

import "@/styles.css";

// 세션이 완전히 만료되면 로그인 화면으로 이동시킨다.
setSessionExpiredHandler(() => {
  void router.navigate("/login", { replace: true });
});

const rootElement = document.getElementById("root");

if (rootElement == null) {
  throw new Error("Root element was not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);

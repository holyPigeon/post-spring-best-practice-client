import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { AppProviders } from "@/providers";
import { routes } from "@/router";

describe("Router", () => {
  it("redirects guests to the login page", () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/"] });

    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    expect(screen.getByRole("heading", { name: "로그인" })).toBeInTheDocument();
  });
});

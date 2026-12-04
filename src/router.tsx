import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { RootLayout } from "./components/RootLayout.tsx";
import { AboutPage } from "./pages/AboutPage.tsx";
import { SearchPage } from "./pages/SearchPage.tsx";
import { TrendingPage } from "./pages/TrendingPage.tsx";
import { validateBoardSearch } from "./lib/search.ts";

const rootRoute = createRootRoute({ component: RootLayout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: validateBoardSearch,
  head: () => ({ meta: [{ title: "Weekly Repos — top GitHub repos this week" }] }),
  component: TrendingPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  head: () => ({ meta: [{ title: "About — Weekly Repos" }] }),
  component: AboutPage,
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({ meta: [{ title: "Global search — Weekly Repos" }] }),
  component: SearchPage,
});

const routeTree = rootRoute.addChildren([indexRoute, aboutRoute, searchRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

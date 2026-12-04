import { HeadContent, Link, Outlet } from "@tanstack/react-router";
import { defaultBoardSearch } from "../lib/search.ts";

export function RootLayout() {
  return (
    <div className="app-shell">
      <HeadContent />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="masthead">
        <Link to="/" search={defaultBoardSearch} className="brand">
          weekly<span>/repos</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link
            to="/"
            search={defaultBoardSearch}
            className="nav-link"
            activeProps={{ className: "active" }}
          >
            Board
          </Link>
          <Link
            to="/search"
            search={{ q: "" }}
            className="nav-link"
            activeProps={{ className: "active" }}
          >
            Search
          </Link>
          <Link to="/about" className="nav-link" activeProps={{ className: "active" }}>
            About
          </Link>
        </nav>
      </header>

      <main id="main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <span>New edition every Monday · 00:00 UTC</span>
        <span>Source: GitHub Trending</span>
      </footer>
    </div>
  );
}

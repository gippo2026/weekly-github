import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { sortOptions, type SortKey } from "../lib/search.ts";

/** `/` opens search, `1`-`3` sort, `Esc` clears the board search field. */
export function useBoardShortcuts(onClearSearch: () => void, onSort: (key: SortKey) => void) {
  const navigate = useNavigate({ from: "/" });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName);

      if (event.key === "/" && !typing) {
        event.preventDefault();
        void navigate({ to: "/search", search: { q: "" } });
        return;
      }
      if (event.key === "Escape" && target.id === "board-search") {
        onClearSearch();
        target.blur();
        return;
      }
      if (!typing && ["1", "2", "3"].includes(event.key)) {
        const option = sortOptions[Number(event.key) - 1];
        if (option) onSort(option.key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, onClearSearch, onSort]);
}

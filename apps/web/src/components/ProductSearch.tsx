"use client";

import { useEffect, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import type { ProductSearchResponse, ProductSuggestion } from "@postgres-everything/shared";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/ui/autocomplete";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/** Quiet period before a keystroke turns into a request. */
const DEBOUNCE_MS = 200;

/** Whether a lookup is in flight, so the dropdown can tell "searching" from "nothing found". */
type SearchStatus = "idle" | "loading" | "done";

/**
 * Search bar for the products page. Queries Postgres full-text + trigram search
 * (via `/api/search`) as the user types and shows the 8 best matches in a
 * dropdown. Matches come from product names, categories and attributes, so
 * terms like `5G` or `Graphite` find products whose features or colours match.
 *
 * Suggestions are display-only for now — there are no product detail pages to
 * link to yet.
 *
 * @returns The rendered search bar and its results dropdown.
 */
export function ProductSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<ProductSuggestion[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS);

  useEffect(() => {
    const term = debouncedQuery.trim();
    if (!term) {
      setResults([]);
      setStatus("idle");
      return;
    }

    // Aborting on cleanup means a slow response for an earlier term can never
    // land after a faster one for a later term and overwrite it.
    const controller = new AbortController();
    setStatus("loading");

    fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Search failed (${res.status})`);
        return res.json() as Promise<ProductSearchResponse>;
      })
      .then((body) => {
        setResults(body.data);
        setStatus("done");
      })
      .catch((err: unknown) => {
        // An abort is the expected outcome of typing another character.
        if (err instanceof Error && err.name === "AbortError") return;
        setResults([]);
        setStatus("done");
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  return (
    // `mode="none"` keeps the list exactly as Postgres ranked it — the default
    // would re-filter the server's results client-side against the input.
    <Autocomplete<ProductSuggestion>
      items={results}
      mode="none"
      value={query}
      onValueChange={setQuery}
      open={open && query.trim().length > 0}
      onOpenChange={setOpen}
      openOnInputClick={false}
    >
      <div className="relative w-full max-w-sm">
        <MagnifyingGlassIcon
          data-icon="inline-start"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <AutocompleteInput
          placeholder="Search products, features, colours..."
          className="pl-7"
        />
      </div>

      <AutocompleteContent>
        <AutocompleteList>
          {(product: ProductSuggestion) => (
            // `value` is the name rather than the product object: pressing an
            // item fills the input from it, and Base UI would otherwise
            // serialise the whole object into the field (a ProductSuggestion
            // has no `label`/`value` key for it to fall back on).
            <AutocompleteItem key={product.id} value={product.name ?? ""}>
              <span className="truncate">{product.name ?? "Untitled product"}</span>
              <span className="shrink-0 font-medium">£{product.price}</span>
            </AutocompleteItem>
          )}
        </AutocompleteList>
        {/* Stays mounted even when there are matches so screen readers announce
            the change; only its children are swapped out. */}
        <AutocompleteEmpty>
          {status === "loading"
            ? "Searching..."
            : status === "done"
              ? "No products match that search."
              : ""}
        </AutocompleteEmpty>
      </AutocompleteContent>
    </Autocomplete>
  );
}

import { NextResponse, type NextRequest } from "next/server";
import type { ProductSearchResponse } from "@postgres-everything/shared";

/** Number of suggestions requested for the search dropdown. */
const SEARCH_LIMIT = 8;

/** Empty result, used for blank queries and upstream failures alike. */
const EMPTY: ProductSearchResponse = { data: [], q: "" };

/**
 * Proxies the search dropdown's requests through to the API's
 * `/products/search` endpoint.
 *
 * This exists so the browser never talks to the API directly: `API_URL` is a
 * server-only env var (no `NEXT_PUBLIC_` prefix) and the API sets no CORS
 * headers, so a client-side fetch would be both cross-origin and pointed at the
 * wrong host. Going through a route handler keeps the request same-origin.
 *
 * @param request - The incoming request; `q` is read from its search params.
 * @returns Ranked suggestions, or an empty list if `q` is blank or the API call fails.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q) return NextResponse.json(EMPTY);

  try {
    const res = await fetch(
      `${process.env.API_URL ?? "http://localhost:3001"}/products/search?q=${encodeURIComponent(q)}&limit=${SEARCH_LIMIT}`,
      { cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Search failed (${res.status})`);
    return NextResponse.json((await res.json()) as ProductSearchResponse);
  } catch {
    // A failed suggestion lookup shouldn't surface as a broken page — the
    // dropdown just shows no matches.
    return NextResponse.json({ ...EMPTY, q });
  }
}

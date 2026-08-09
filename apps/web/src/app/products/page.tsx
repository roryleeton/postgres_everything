import Image from "next/image";
import Link from "next/link";
import type { ProductListResponse } from "@postgres-everything/shared";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const PAGE_SIZE = 12;

async function getProducts(
  page: number,
): Promise<{ result: ProductListResponse | null; fetchError: string | null }> {
  try {
    const res = await fetch(
      `${process.env.API_URL ?? "http://localhost:3001"}/products?page=${page}&pageSize=${PAGE_SIZE}`,
      { cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
    return { result: (await res.json()) as ProductListResponse, fetchError: null };
  } catch (err) {
    return { result: null, fetchError: err instanceof Error ? err.message : String(err) };
  }
}

function buildPageItems(current: number, total: number): (number | "ellipsis")[] {
  const keep = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  let prev = 0;
  for (const n of sorted) {
    if (prev && n - prev > 1) items.push("ellipsis");
    items.push(n);
    prev = n;
  }
  return items;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const requested = Number(searchParams.page ?? "1");
  const page = Number.isFinite(requested) && requested >= 1 ? Math.floor(requested) : 1;
  const { result, fetchError } = await getProducts(page);

  if (!result) {
    return (
      <section className="flex h-full w-full flex-col items-center justify-center px-9 py-6">
        <p className="text-destructive text-sm">
          Failed to load products{fetchError ? `: ${fetchError}` : "."}
        </p>
      </section>
    );
  }

  const { data: products, totalPages } = result;
  const pageItems = buildPageItems(page, totalPages);

  return (
    <section className="flex h-full w-full flex-col gap-6 overflow-hidden px-9 pt-9 pb-6">
      <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-3 gap-8">
        {products.map((product) => (
          <Card key={product.id} className="min-h-0 gap-2 pt-0">
            <div className="relative min-h-0 flex-1">
              <Image
                src={`https://avatar.vercel.sh/shadcn${product.category ?? 1}`}
                alt={product.name ?? "Product"}
                fill
                sizes="(max-width: 1280px) 25vw, 300px"
                className="object-cover"
              />
            </div>
            <CardHeader className="shrink-0 gap-0.5">
              <CardTitle className="truncate">{product.name ?? "Untitled product"}</CardTitle>
              <CardDescription className="line-clamp-2">
                Features: {(product.attributes?.features ?? []).join(", ")}
              </CardDescription>
              <CardAction>
                <h1 className="text-[18px]"><strong>£{product.price}</strong></h1>
              </CardAction>
            </CardHeader>
            <CardFooter className="shrink-0 justify-end">
              <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/products/${product.id}`} />}>
                View
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Pagination className="shrink-0">
        <PaginationContent>
          <PaginationItem>
            {page > 1 ? (
              <PaginationPrevious href={`?page=${page - 1}`} />
            ) : (
              <PaginationPrevious href="#" aria-disabled className="pointer-events-none opacity-50" />
            )}
          </PaginationItem>

          {pageItems.map((item, idx) =>
            item === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${idx}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <PaginationLink href={`?page=${item}`} isActive={item === page}>
                  {item}
                </PaginationLink>
              </PaginationItem>
            ),
          )}

          <PaginationItem>
            {page < totalPages ? (
              <PaginationNext href={`?page=${page + 1}`} />
            ) : (
              <PaginationNext href="#" aria-disabled className="pointer-events-none opacity-50" />
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </section>
  );
}

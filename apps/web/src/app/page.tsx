import type { HealthResponse } from "@postgres-everything/shared";

async function getHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://localhost:3001"}/health`, {
      cache: "no-store",
    });
    return (await res.json()) as HealthResponse;
  } catch {
    return null;
  }
}

export default async function Page() {
  const health = await getHealth();

  return (
    <main>
      <h1>postgres-everything</h1>
      <p>API status: {health?.status ?? "unreachable"}</p>
    </main>
  );
}

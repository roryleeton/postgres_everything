import type { HealthResponse } from "@postgres-everything/shared";
import { CheckIcon, OctagonIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";

import { Badge } from "@/components/ui/badge";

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

function getStatusPresentation(health: HealthResponse | null) {
  if (health?.status === "ok") {
    return { variant: "success" as const, icon: CheckIcon, text: "OK" };
  }
  if (health?.status === "error") {
    return { variant: "destructive" as const, icon: OctagonIcon, text: "Error" };
  }
  return { variant: "warning" as const, icon: WarningIcon, text: "Warning" };
}

export async function ConnectionStatus() {
  const health = await getHealth();
  const status = getStatusPresentation(health);
  const StatusIcon = status.icon;

  return (
    <div className="flex w-auto items-center justify-end gap-2">
      <span>connection:</span>
      <Badge variant={status.variant}>
        <StatusIcon data-icon="inline-start" />
        {status.text}
      </Badge>
    </div>
  );
}

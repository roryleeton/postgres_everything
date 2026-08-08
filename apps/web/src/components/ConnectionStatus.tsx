import type { HealthResponse } from "@postgres-everything/shared";
import { CheckIcon, OctagonIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

async function getHealth(): Promise<{ health: HealthResponse | null; fetchError: string | null }> {
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://localhost:3001"}/health`, {
      cache: "no-store",
    });
    return { health: (await res.json()) as HealthResponse, fetchError: null };
  } catch (err) {
    return { health: null, fetchError: err instanceof Error ? err.message : String(err) };
  }
}

function getStatusPresentation(health: HealthResponse | null, fetchError: string | null) {
  if (health?.status === "ok") {
    return { variant: "success" as const, icon: CheckIcon, text: "OK", errorMessage: null };
  }
  if (health?.status === "error") {
    return { variant: "destructive" as const, icon: OctagonIcon, text: "Error", errorMessage: health.error };
  }
  return { variant: "warning" as const, icon: WarningIcon, text: "Warning", errorMessage: fetchError };
}

export async function ConnectionStatus() {
  const { health, fetchError } = await getHealth();
  const status = getStatusPresentation(health, fetchError);
  const StatusIcon = status.icon;

  const badge = (
    <Badge variant={status.variant} className="cursor-pointer">
      <StatusIcon data-icon="inline-start" />
      {status.text}
    </Badge>
  );

  return (
    <div className="flex w-auto items-center justify-end gap-2">
      <span>connection:</span>
      {status.errorMessage ? (
        <Tooltip>
          <TooltipTrigger render={badge} />
          <TooltipContent>
            <pre className="whitespace-pre-wrap">
              <code>{status.errorMessage}</code>
            </pre>
          </TooltipContent>
        </Tooltip>
      ) : (
        badge
      )}
    </div>
  );
}

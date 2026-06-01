import { Badge } from "@/components/ui/badge";
import type { ActionState } from "@/types/forms";

export function ActionMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;

  return (
    <div className="rounded-md border bg-muted p-3 text-sm">
      <Badge variant={state.ok ? "success" : "destructive"}>{state.ok ? "Success" : "Error"}</Badge>
      <p className="mt-2">{state.message}</p>
    </div>
  );
}

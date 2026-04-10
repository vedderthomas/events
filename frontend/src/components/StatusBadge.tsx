import { Calendar, Check, CheckCheck } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import type { EventStatus } from "@/lib/types";

interface Props {
  status: EventStatus;
  hasDebrief?: boolean;
}

export function StatusBadge({ status, hasDebrief }: Props) {
  if (hasDebrief) {
    return (
      <Pill tone="success">
        <CheckCheck size={12} />
        Teruggekoppeld
      </Pill>
    );
  }
  if (status === "attended") {
    return (
      <Pill tone="warn">
        <Check size={12} />
        Bezocht
      </Pill>
    );
  }
  if (status === "cancelled") {
    return <Pill tone="danger">Geannuleerd</Pill>;
  }
  return (
    <Pill tone="brand">
      <Calendar size={12} />
      Gepland
    </Pill>
  );
}

import { CalendarDays, MapPin, RotateCcw, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { fmtDate, fmtRelative } from "@/lib/format";
import { useDeletedEvents, useRestoreEvent } from "@/lib/queries";
import type { Event } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function TrashDialog({ open, onClose }: Props) {
  const { data: events, isPending } = useDeletedEvents();
  const restore = useRestoreEvent();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Prullenbak"
      description="Per ongeluk een event verwijderd? Hier kun je het terugzetten."
    >
      {isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : !events || events.length === 0 ? (
        <EmptyState
          icon={<Trash2 size={22} />}
          title="Prullenbak is leeg"
          description="Er zijn geen verwijderde events om terug te zetten."
        />
      ) : (
        <ul className="space-y-3">
          {events.map((e) => (
            <DeletedEventRow
              key={e.id}
              event={e}
              onRestore={() => restore.mutate(e.id)}
              isPending={restore.isPending}
            />
          ))}
        </ul>
      )}
    </Dialog>
  );
}

function DeletedEventRow({
  event,
  onRestore,
  isPending,
}: {
  event: Event;
  onRestore: () => void;
  isPending: boolean;
}) {
  const trackColor = event.track?.color ?? "#94a3b8";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="relative rounded-2xl border border-ink-200 bg-white p-4 flex items-start gap-4 overflow-hidden"
    >
      <span
        aria-hidden
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ background: trackColor }}
      />
      <div className="flex-1 min-w-0 pl-2">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          {event.track && (
            <Pill tone="track" color={trackColor}>
              {event.track.name}
            </Pill>
          )}
          {event.deleted_at && (
            <span className="text-xs text-ink-400">
              verwijderd {fmtRelative(event.deleted_at)}
            </span>
          )}
        </div>
        <h3 className="text-sm font-bold text-ink-900 leading-snug">{event.title}</h3>
        <div className="mt-1 flex items-center gap-3 text-xs text-ink-500 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={12} />
            {fmtDate(event.starts_at)}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} />
              {event.location}
            </span>
          )}
          {event.person && (
            <span className="inline-flex items-center gap-1.5">
              <Avatar
                name={event.person.name}
                color={event.person.avatar_color}
                size="sm"
              />
              {event.person.name}
            </span>
          )}
        </div>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={onRestore}
        disabled={isPending}
        leftIcon={<RotateCcw size={14} />}
      >
        Herstel
      </Button>
    </motion.li>
  );
}

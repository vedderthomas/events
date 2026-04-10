import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarPlus, Inbox, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EventCard } from "@/components/EventCard";
import { EventDetailDialog } from "@/components/EventDetailDialog";
import { EventForm } from "@/components/EventForm";
import { useEvents, useTracks } from "@/lib/queries";
import type { EventStatus } from "@/lib/types";
import { cn } from "@/lib/cn";

type StatusFilter = "all" | EventStatus | "debriefed";

export function EventsPage() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [trackId, setTrackId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);

  const { data: tracks } = useTracks();
  const { data: events, isPending } = useEvents({
    track_id: trackId ?? undefined,
    status: status === "all" || status === "debriefed" ? undefined : status,
  });

  const filtered = useMemo(() => {
    if (!events) return [];
    let result = events;
    if (status === "debriefed") result = result.filter((e) => e.has_learnings);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description?.toLowerCase().includes(q) ||
          e.location?.toLowerCase().includes(q) ||
          e.person?.name.toLowerCase().includes(q) ||
          e.track?.name.toLowerCase().includes(q) ||
          e.topics?.some((t) => t.toLowerCase().includes(q)),
      );
    }
    return result;
  }, [events, status, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Events</h1>
          <p className="mt-1 text-ink-500">
            Alles wat het team plant, bezoekt en terugkoppelt.
          </p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => setShowNew(true)}>
          Nieuw event
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Zoek events..."
              className="w-full rounded-lg border-2 border-ink-200 bg-ink-50 py-1.5 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200 transition"
            />
          </div>
          <div className="hidden sm:block h-6 w-px bg-ink-200" />
          <SegBar
            value={status}
            onChange={(v) => setStatus(v as StatusFilter)}
            options={[
              { value: "all", label: "Alles" },
              { value: "planned", label: "Gepland" },
              { value: "attended", label: "Bezocht" },
              { value: "debriefed", label: "Teruggekoppeld" },
            ]}
          />
          <div className="ml-auto" />
          <button
            type="button"
            onClick={() => setTrackId(null)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition",
              trackId === null
                ? "bg-ink-900 text-white"
                : "bg-ink-100 text-ink-600 hover:bg-ink-200",
            )}
          >
            Alle thema's
          </button>
          {tracks?.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTrackId(t.id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition",
                trackId === t.id
                  ? "text-white shadow-soft"
                  : "bg-ink-100 text-ink-600 hover:bg-ink-200",
              )}
              style={
                trackId === t.id
                  ? { background: t.color }
                  : undefined
              }
            >
              {t.name}
            </button>
          ))}
        </div>
      </Card>

      {/* Grid */}
      {isPending ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Inbox size={22} />}
          title="Geen events met deze filters"
          description="Verander de filters of voeg een nieuw event toe."
          action={
            <Button leftIcon={<CalendarPlus size={16} />} onClick={() => setShowNew(true)}>
              Nieuw event
            </Button>
          }
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filtered.map((e) => (
            <EventCard key={e.id} event={e} onClick={() => setOpenId(e.id)} />
          ))}
        </motion.div>
      )}

      <EventDetailDialog eventId={openId} onClose={() => setOpenId(null)} />

      <Dialog
        open={showNew}
        onClose={() => setShowNew(false)}
        title="Nieuw event"
        description="Welke conferentie, cursus of meetup gaat het team bezoeken?"
      >
        <EventForm
          onCancel={() => setShowNew(false)}
          onSuccess={() => setShowNew(false)}
        />
      </Dialog>
    </div>
  );
}

function SegBar<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="inline-flex items-center rounded-xl bg-ink-100 p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            value === opt.value
              ? "bg-white text-ink-900 shadow-soft"
              : "text-ink-500 hover:text-ink-700",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

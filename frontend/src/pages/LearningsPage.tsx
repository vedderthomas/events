import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { LearningCard } from "@/components/LearningCard";
import { EventDetailDialog } from "@/components/EventDetailDialog";
import { InitiativeDetailDialog } from "@/components/InitiativeDetailDialog";
import { useLearnings, useTracks } from "@/lib/queries";
import { cn } from "@/lib/cn";

type SourceFilter = "all" | "event" | "initiative";

export function LearningsPage() {
  const [trackId, setTrackId] = useState<number | null>(null);
  const [source, setSource] = useState<SourceFilter>("all");
  const [openEventId, setOpenEventId] = useState<number | null>(null);
  const [openInitiativeId, setOpenInitiativeId] = useState<number | null>(null);
  const { data: tracks } = useTracks();
  const { data: learnings, isPending } = useLearnings(200);

  const filtered = useMemo(() => {
    if (!learnings) return [];
    let result = learnings;
    if (trackId != null) {
      result = result.filter(
        (l) => l.event?.track?.id === trackId || l.initiative?.track?.id === trackId,
      );
    }
    if (source === "event") {
      result = result.filter((l) => l.event_id != null);
    } else if (source === "initiative") {
      result = result.filter((l) => l.initiative_id != null);
    }
    return result;
  }, [learnings, trackId, source]);

  function handleCardClick(l: { event_id?: number | null; initiative_id?: number | null }) {
    if (l.event_id) setOpenEventId(l.event_id);
    else if (l.initiative_id) setOpenInitiativeId(l.initiative_id);
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden bg-brand-500 text-white p-8 md:p-10"
      >
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-accent-500 text-black px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles size={12} />
            Wall of inspiration
          </div>
          <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Wat de Innovatie Hub heeft geleerd
          </h1>
          <p className="mt-3 text-lg text-white/90 max-w-2xl">
            Elke take-away uit conferenties, cursussen, experimenten en interne projecten
            — in een oogopslag te scannen, zodat jij meteen geinspireerd raakt.
          </p>
        </div>
      </motion.div>

      <Card className="p-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Source filter */}
          <div className="inline-flex items-center rounded-xl bg-ink-100 p-1">
            {([
              { value: "all", label: "Alles" },
              { value: "event", label: "Events" },
              { value: "initiative", label: "Initiatieven" },
            ] as const).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSource(opt.value)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  source === opt.value
                    ? "bg-white text-ink-900 shadow-soft"
                    : "text-ink-500 hover:text-ink-700",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="hidden sm:block h-6 w-px bg-ink-200" />
          <button
            type="button"
            onClick={() => setTrackId(null)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition",
              trackId === null
                ? "bg-ink-900 text-white shadow-soft"
                : "bg-ink-50 text-ink-600 hover:bg-ink-100",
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
                "rounded-full px-4 py-1.5 text-sm font-semibold transition",
                trackId === t.id
                  ? "text-white shadow-soft"
                  : "bg-ink-50 text-ink-600 hover:bg-ink-100",
              )}
              style={trackId === t.id ? { background: t.color } : undefined}
            >
              {t.name}
            </button>
          ))}
          <span className="ml-auto text-xs text-ink-500">
            {filtered.length} {filtered.length === 1 ? "learning" : "learnings"}
          </span>
        </div>
      </Card>

      {isPending ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Lightbulb size={22} />}
          title="Nog geen learnings"
          description="Open een event of initiatief en klik op 'Voeg learning toe' om de eerste learning te delen."
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {filtered.map((l) => (
            <LearningCard
              key={l.id}
              learning={l}
              size="lg"
              onClick={() => handleCardClick(l)}
            />
          ))}
        </motion.div>
      )}

      <EventDetailDialog eventId={openEventId} onClose={() => setOpenEventId(null)} />
      <InitiativeDetailDialog initiativeId={openInitiativeId} onClose={() => setOpenInitiativeId(null)} />
    </div>
  );
}

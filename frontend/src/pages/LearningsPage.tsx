import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { LearningCard } from "@/components/LearningCard";
import { EventDetailDialog } from "@/components/EventDetailDialog";
import { useLearnings, useTracks } from "@/lib/queries";
import { cn } from "@/lib/cn";

export function LearningsPage() {
  const [trackId, setTrackId] = useState<number | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const { data: tracks } = useTracks();
  const { data: learnings, isPending } = useLearnings(200);

  const filtered = useMemo(() => {
    if (!learnings) return [];
    if (trackId == null) return learnings;
    return learnings.filter((l) => l.event?.track?.id === trackId);
  }, [learnings, trackId]);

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
            Elke take-away die het team heeft opgehaald uit conferenties, cursussen
            en debatten — in één oogopslag te scannen, zodat jij meteen geïnspireerd raakt.
          </p>
        </div>
      </motion.div>

      <Card className="p-3">
        <div className="flex items-center gap-2 flex-wrap">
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
          description="Open een event in de events-pagina en klik op 'Voeg learning toe' om de eerste learning te delen."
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
              onClick={() => l.event_id && setOpenId(l.event_id)}
            />
          ))}
        </motion.div>
      )}

      <EventDetailDialog eventId={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}

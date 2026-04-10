import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  CheckCheck,
  Plus,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { EventCard } from "@/components/EventCard";
import { EventDetailDialog } from "@/components/EventDetailDialog";
import { EventForm } from "@/components/EventForm";
import { LearningCard } from "@/components/LearningCard";
import { Dialog } from "@/components/ui/Dialog";
import { useLearnings, useOverview } from "@/lib/queries";

export function HomePage() {
  const { data, isPending } = useOverview();
  const { data: learnings } = useLearnings();
  const [openEventId, setOpenEventId] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);

  if (isPending || !data) {
    return <HomeSkeleton />;
  }

  const heroLearnings = (learnings ?? []).slice(0, 4);
  const openLearningEvent = (eventId: number | undefined) => {
    if (eventId != null) setOpenEventId(eventId);
  };

  return (
    <div className="space-y-12">
      {/* Hero — UWV bright blue, exact als de Welkom-banner op uwv.nl */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
        className="relative overflow-hidden bg-brand-500 text-white"
      >
        <div className="relative px-8 py-10 md:px-12 md:py-14">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 bg-accent-500 text-black px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles size={12} />
                Innovatie Hub · Jaaroverzicht {data.year}
              </div>
              <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                Welkom 👋
              </h1>
              <p className="mt-3 text-lg text-white/90 max-w-md">
                Hier zie je in één oogopslag wat het team heeft geleerd, wat eraan
                komt, en hoe ver we zijn met het jaarlijkse leerdoel.
              </p>
            </div>

            <div className="w-full md:w-auto">
              <div className="bg-black/30 p-6 md:p-7 border-l-4 border-accent-500 min-w-[280px]">
                <div className="text-xs font-semibold uppercase tracking-wider text-white/70">
                  Doel gehaald
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-5xl md:text-6xl font-extrabold tracking-tight tabular-nums">
                    {data.goal_met_count}
                  </span>
                  <span className="text-2xl text-white/70 font-semibold">
                    / {data.team_size}
                  </span>
                </div>
                <div className="mt-3 text-sm text-white/80">
                  {data.goal_met_pct}% van het team
                </div>
                <div className="mt-4 h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-white"
                    initial={{ width: 0 }}
                    animate={{ width: `${data.goal_met_pct}%` }}
                    transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ⭐ LEARNINGS — promoted to be the second section, large format */}
      {heroLearnings.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles size={12} />
                Vers van het team
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink-900">
                Recent geleerd
              </h2>
              <p className="mt-1 text-ink-500">
                Scroll en raak geïnspireerd — élke take-away staat er prominent.
              </p>
            </div>
            <Link
              to="/learnings"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-700 shadow-soft hover:bg-ink-50 transition"
            >
              Alle learnings
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {heroLearnings.map((l) => (
              <LearningCard
                key={l.id}
                learning={l}
                size="lg"
                onClick={() => openLearningEvent(l.event_id)}
              />
            ))}
          </div>
          <div className="mt-5 sm:hidden">
            <Link
              to="/learnings"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white border border-ink-200 px-4 py-3 text-sm font-semibold text-ink-700 shadow-soft hover:bg-ink-50 transition"
            >
              Alle learnings
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      )}

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          icon={<CalendarDays size={18} />}
          label="Totaal events"
          value={data.total_events}
          tone="brand"
        />
        <KpiCard
          icon={<Users size={18} />}
          label="Bezocht"
          value={data.attended_events}
          tone="warn"
        />
        <KpiCard
          icon={<CheckCheck size={18} />}
          label="Teruggekoppeld"
          value={data.debriefed_events}
          tone="success"
        />
        <KpiCard
          icon={<Target size={18} />}
          label="Doel gehaald"
          value={`${data.goal_met_pct}%`}
          tone="accent"
        />
      </div>

      {/* Per track */}
      <Section
        title="Per thema"
        description="Hoe verdelen events en learnings zich over de drie UWV-thema's."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.tracks_with_counts.map((t) => {
            const total = Math.max(...data.tracks_with_counts.map((x) => x.event_count), 1);
            const pct = (t.event_count / total) * 100;
            return (
              <Card key={t.id} className="p-5" hover>
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="h-10 w-10 rounded-2xl shadow-soft grid place-items-center text-white font-bold"
                    style={{
                      background: `linear-gradient(135deg, ${t.color} 0%, ${t.color}cc 100%)`,
                    }}
                  >
                    {t.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-ink-900 truncate">{t.name}</div>
                    <div className="text-xs text-ink-500">
                      {t.event_count} events · {t.debriefed_count} teruggekoppeld
                    </div>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-ink-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full"
                    style={{ background: t.color }}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </Section>

      {/* Per persoon */}
      <Section
        title="Hoe staat het team ervoor?"
        description="Iedereen die dit jaar al een learning heeft gedeeld."
      >
        <Card className="p-2">
          <ul className="divide-y divide-ink-100">
            {data.person_progress.map((p) => (
              <li key={p.person.id} className="flex items-center gap-4 px-4 py-3">
                <Avatar name={p.person.name} color={p.person.avatar_color} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-ink-900">{p.person.name}</div>
                  <div className="text-xs text-ink-500">
                    {p.total_events} events · {p.debriefed_events} teruggekoppeld
                  </div>
                </div>
                {p.goal_met ? (
                  <Pill tone="success">
                    <CheckCheck size={12} /> doel gehaald
                  </Pill>
                ) : p.total_events > 0 ? (
                  <Pill tone="warn">bezig</Pill>
                ) : (
                  <Pill tone="neutral">nog niets</Pill>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </Section>

      {/* Upcoming events rail */}
      <Section
        title="Komende events"
        description="Wat staat er deze maanden op de planning?"
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setShowNew(true)}>
            Nieuw event
          </Button>
        }
      >
        {data.upcoming_events.length === 0 ? (
          <Card className="p-10 text-center text-ink-500">
            Nog geen geplande events.{" "}
            <button
              type="button"
              className="text-brand-600 font-semibold hover:underline"
              onClick={() => setShowNew(true)}
            >
              Voeg er één toe
            </button>
            .
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.upcoming_events.map((e) => (
              <EventCard key={e.id} event={e} onClick={() => setOpenEventId(e.id)} />
            ))}
          </div>
        )}
      </Section>

      <EventDetailDialog eventId={openEventId} onClose={() => setOpenEventId(null)} />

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

function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900">{title}</h2>
          {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function KpiCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  tone: "brand" | "warn" | "success" | "accent";
}) {
  const toneBg: Record<string, string> = {
    brand: "from-brand-500 to-brand-700",
    warn: "from-amber-500 to-amber-700",
    success: "from-emerald-500 to-emerald-700",
    accent: "from-accent-500 to-accent-600",
  };
  const toneText: Record<string, string> = {
    brand: "text-brand-700",
    warn: "text-amber-700",
    success: "text-emerald-700",
    accent: "text-accent-600",
  };
  return (
    <Card className="p-5 relative overflow-hidden">
      <div
        aria-hidden
        className={`absolute -top-12 -right-10 h-32 w-32 rounded-full bg-gradient-to-br ${toneBg[tone]} opacity-10 blur-2xl`}
      />
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
        <span className={toneText[tone]}>{icon}</span>
        {label}
      </div>
      <div className="mt-2 text-3xl md:text-4xl font-extrabold tracking-tight text-ink-900 tabular-nums">
        {value}
      </div>
    </Card>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-10">
      <Skeleton className="h-64 w-full" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    </div>
  );
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MoreVertical,
  Plus,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { StatusBadge } from "./StatusBadge";
import { LearningForm } from "./LearningForm";
import { AssignPersonDialog } from "./AssignPersonDialog";
import { fmtDateLong, fmtRelative } from "@/lib/format";
import {
  useDeleteEvent,
  useDeleteLearning,
  useEvent,
  useMarkAttended,
  useUpdateEvent,
} from "@/lib/queries";
import type { Event, Learning } from "@/lib/types";

interface Props {
  eventId: number | null;
  onClose: () => void;
}

export function EventDetailDialog({ eventId, onClose }: Props) {
  const open = eventId != null;
  const { data: event } = useEvent(eventId);
  const markAttended = useMarkAttended();
  const deleteEvent = useDeleteEvent();
  const updateEvent = useUpdateEvent(eventId ?? 0);
  const [adding, setAdding] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function removeTopic(topic: string) {
    if (!event) return;
    const next = event.topics.filter((t) => t !== topic);
    updateEvent.mutate({ topics: next });
  }

  if (!open) return null;

  const trackColor = event?.track?.color ?? "#94a3b8";

  return (
    <Dialog open={open} onClose={onClose} size="lg">
      {!event ? (
        <div className="space-y-3">
          <div className="h-6 w-2/3 animate-pulse rounded bg-ink-100" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-ink-100" />
          <div className="h-32 w-full animate-pulse rounded bg-ink-100" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Hero */}
          <div className="-mx-6 -mt-5 px-6 pt-6 pb-6 relative overflow-hidden">
            <div
              aria-hidden
              className="absolute inset-0 opacity-10"
              style={{
                background: `radial-gradient(120% 120% at 0% 0%, ${trackColor} 0%, transparent 60%)`,
              }}
            />
            <div className="relative">
              <div className="flex items-center gap-2 flex-wrap mb-3">
                {event.track && (
                  <Pill tone="track" color={trackColor}>
                    {event.track.name}
                  </Pill>
                )}
                <StatusBadge
                  status={event.status}
                  hasDebrief={event.has_learnings}
                />

                {/* Discreet menu — verwijderen zit hier verstopt */}
                <div className="relative ml-auto">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="rounded-lg p-1.5 text-ink-400 hover:text-ink-700 hover:bg-ink-100 transition"
                    aria-label="Meer opties"
                  >
                    <MoreVertical size={16} />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-1 z-10 w-56 rounded-xl bg-white border border-ink-200 shadow-lift py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setConfirmDelete(true);
                        }}
                        className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                      >
                        <Trash2 size={14} />
                        Event verwijderen…
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-ink-900">
                {event.title}
              </h2>

              {/* Description — direct onder titel */}
              {event.description && (
                <p className="mt-3 text-sm text-ink-600 leading-relaxed">
                  {event.description}
                </p>
              )}

              {/* Topic-bubbels — klik op het kruisje om er een weg te halen */}
              {event.topics && event.topics.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {event.topics.map((topic) => (
                    <span
                      key={topic}
                      className="group/bubble inline-flex items-center gap-1 rounded-full pl-3 pr-1 py-1 text-xs font-semibold transition"
                      style={{
                        background: `${trackColor}1a`,
                        color: trackColor,
                      }}
                    >
                      {topic}
                      <button
                        type="button"
                        onClick={() => removeTopic(topic)}
                        disabled={updateEvent.isPending}
                        className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full opacity-40 hover:opacity-100 hover:bg-white/40 transition disabled:cursor-not-allowed"
                        aria-label={`Verwijder onderwerp ${topic}`}
                      >
                        <X size={11} strokeWidth={3} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-600">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={16} className="text-ink-400" />
                  {fmtDateLong(event.starts_at)}
                </span>
                {event.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={16} className="text-ink-400" />
                    {event.location}
                  </span>
                )}
                {event.url && (
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-brand-600 hover:text-brand-800"
                  >
                    <ExternalLink size={16} />
                    Bezoek website
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Person */}
          {event.person ? (
            <div className="flex items-center gap-3 rounded-2xl bg-ink-50 border border-ink-100 px-4 py-3">
              <Avatar
                name={event.person.name}
                color={event.person.avatar_color}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm text-ink-500">gaat / ging</div>
                <div className="text-base font-bold text-ink-900">
                  {event.person.name}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setAssignOpen(true)}
              >
                Wijzig
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50 border border-brand-100 px-4 py-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-brand-300 text-brand-400 text-xl">
                ?
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm text-brand-700">Nog niemand toegewezen</div>
                <div className="text-xs text-brand-600/70">
                  Wie van het team gaat hier naartoe?
                </div>
              </div>
              <Button
                type="button"
                onClick={() => setAssignOpen(true)}
                leftIcon={<UserPlus size={14} />}
                size="sm"
              >
                Toewijzen
              </Button>
            </div>
          )}

          {/* Lifecycle */}
          <Lifecycle status={event.status} hasDebrief={event.has_learnings} />

          {/* Actions */}
          {event.status === "planned" && (
            <div>
              <Button
                variant="secondary"
                leftIcon={<CheckCircle2 size={16} />}
                onClick={() => markAttended.mutate(event.id)}
                disabled={markAttended.isPending}
              >
                Markeer als bezocht
              </Button>
            </div>
          )}

          {/* Learnings sectie — altijd zichtbaar, zodat duidelijk is dat je er meerdere kunt toevoegen */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-emerald-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink-700">
                Learnings ({event.learnings.length})
              </h3>
            </div>

            <div className="space-y-3">
              {event.learnings.map((learning) => (
                <LearningRow key={learning.id} learning={learning} />
              ))}

              <AnimatePresence>
                {adding && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-2xl bg-ink-50 border border-ink-100 p-5">
                      <LearningForm
                        eventId={event.id}
                        onCancel={() => setAdding(false)}
                        onSuccess={() => setAdding(false)}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!adding && (
                <button
                  type="button"
                  onClick={() => setAdding(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 px-4 py-4 text-sm font-semibold text-ink-500 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 transition"
                >
                  <Plus size={16} />
                  {event.learnings.length === 0
                    ? "Voeg de eerste learning toe"
                    : "Voeg nog een learning toe"}
                </button>
              )}
            </div>
          </div>

          <AssignPersonDialog
            event={event}
            open={assignOpen}
            onClose={() => setAssignOpen(false)}
          />

          <ConfirmDeleteDialog
            event={event}
            open={confirmDelete}
            onClose={() => setConfirmDelete(false)}
            onConfirm={async () => {
              await deleteEvent.mutateAsync(event.id);
              setConfirmDelete(false);
              onClose();
            }}
            isPending={deleteEvent.isPending}
          />
        </div>
      )}
    </Dialog>
  );
}

function LearningRow({ learning }: { learning: Learning }) {
  const del = useDeleteLearning();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-50/30 border border-emerald-200 p-5 group"
    >
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-bold text-emerald-950 leading-snug">
            {learning.title}
          </h4>
          <p className="mt-2 text-sm text-emerald-900/80 whitespace-pre-wrap leading-relaxed">
            {learning.body}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700/70">
            {learning.person ? (
              <>
                <Avatar
                  name={learning.person.name}
                  color={learning.person.avatar_color}
                  size="sm"
                />
                <span className="font-semibold text-emerald-900">
                  {learning.person.name}
                </span>
              </>
            ) : (
              <span className="font-semibold">Anoniem</span>
            )}
            <span>·</span>
            <span>{fmtRelative(learning.submitted_at)}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirm("Deze learning verwijderen?")) {
              del.mutate(learning.id);
            }
          }}
          className="opacity-0 group-hover:opacity-100 rounded-lg p-1 text-emerald-700/40 hover:text-red-600 hover:bg-white transition"
          aria-label="Verwijder learning"
        >
          <X size={14} />
        </button>
      </div>
    </motion.div>
  );
}

function Lifecycle({
  status,
  hasDebrief,
}: {
  status: "planned" | "attended" | "cancelled";
  hasDebrief: boolean;
}) {
  const steps = [
    { key: "planned", label: "Toegevoegd", done: true },
    { key: "attended", label: "Bezocht", done: status === "attended" || hasDebrief },
    { key: "debriefed", label: "Teruggekoppeld", done: hasDebrief },
  ];
  return (
    <div className="flex items-center gap-2">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-2 flex-1">
          <div
            className={`h-8 w-8 rounded-full border-2 grid place-items-center text-xs font-bold transition ${
              s.done
                ? "bg-brand-600 border-brand-600 text-white shadow-glow"
                : "bg-white border-ink-200 text-ink-400"
            }`}
          >
            {s.done ? "✓" : i + 1}
          </div>
          <span
            className={`text-xs font-semibold ${
              s.done ? "text-ink-900" : "text-ink-400"
            }`}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <div
              className={`flex-1 h-0.5 rounded-full ${
                steps[i + 1].done ? "bg-brand-600" : "bg-ink-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function ConfirmDeleteDialog({
  event,
  open,
  onClose,
  onConfirm,
  isPending,
}: {
  event: Event;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  const [text, setText] = useState("");
  const required = "verwijder";
  const ok = text.trim().toLowerCase() === required;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title="Weet je het zeker?"
      description={`Je staat op het punt "${event.title}" te verwijderen. Dit verplaatst hem naar de prullenbak — je kunt 'm daar terugzetten.`}
    >
      <div className="space-y-4">
        <p className="text-sm text-ink-600">
          Type <strong className="font-mono">{required}</strong> om te bevestigen.
        </p>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={required}
          className="w-full rounded-xl border border-ink-200 px-3 py-2 font-mono text-sm"
          autoFocus
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Annuleren
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            disabled={!ok || isPending}
            leftIcon={<Trash2 size={14} />}
          >
            Verwijderen
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

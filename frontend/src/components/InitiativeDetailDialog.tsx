import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Beaker,
  MoreVertical,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { LearningForm } from "./LearningForm";
import { fmtRelative } from "@/lib/format";
import {
  useDeleteInitiative,
  useDeleteLearning,
  useInitiative,
} from "@/lib/queries";
import type { Initiative, Learning } from "@/lib/types";

const statusLabel: Record<string, string> = {
  active: "Actief",
  completed: "Afgerond",
  paused: "Gepauzeerd",
};

interface Props {
  initiativeId: number | null;
  onClose: () => void;
}

export function InitiativeDetailDialog({ initiativeId, onClose }: Props) {
  const open = initiativeId != null;
  const { data: initiative } = useInitiative(initiativeId);
  const deleteInitiative = useDeleteInitiative();
  const [adding, setAdding] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!open) return null;

  const trackColor = initiative?.track?.color ?? "#6366f1";

  return (
    <Dialog open={open} onClose={onClose} size="lg">
      {!initiative ? (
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
                {initiative.track && (
                  <Pill tone="track" color={trackColor}>
                    {initiative.track.name}
                  </Pill>
                )}
                <Pill tone={initiative.status === "active" ? "success" : initiative.status === "paused" ? "warn" : "neutral"}>
                  {statusLabel[initiative.status]}
                </Pill>
                <span className="inline-flex items-center gap-1 bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                  <Beaker size={10} />
                  Initiatief
                </span>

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
                        Initiatief verwijderen...
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-ink-900">
                {initiative.title}
              </h2>

              {initiative.description && (
                <p className="mt-3 text-sm text-ink-600 leading-relaxed whitespace-pre-wrap">
                  {initiative.description}
                </p>
              )}
            </div>
          </div>

          {/* Person */}
          {initiative.person && (
            <div className="flex items-center gap-3 rounded-2xl bg-ink-50 border border-ink-100 px-4 py-3">
              <Avatar
                name={initiative.person.name}
                color={initiative.person.avatar_color}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm text-ink-500">Trekker</div>
                <div className="text-base font-bold text-ink-900">
                  {initiative.person.name}
                </div>
              </div>
            </div>
          )}

          {/* Learnings */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-emerald-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink-700">
                Learnings ({initiative.learnings.length})
              </h3>
            </div>

            <div className="space-y-3">
              {initiative.learnings.map((learning) => (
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
                        initiativeId={initiative.id}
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
                  {initiative.learnings.length === 0
                    ? "Voeg de eerste learning toe"
                    : "Voeg nog een learning toe"}
                </button>
              )}
            </div>
          </div>

          {confirmDelete && (
            <ConfirmDeleteDialog
              initiative={initiative}
              open={confirmDelete}
              onClose={() => setConfirmDelete(false)}
              onConfirm={async () => {
                await deleteInitiative.mutateAsync(initiative.id);
                setConfirmDelete(false);
                onClose();
              }}
              isPending={deleteInitiative.isPending}
            />
          )}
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

function ConfirmDeleteDialog({
  initiative,
  open,
  onClose,
  onConfirm,
  isPending,
}: {
  initiative: Initiative;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title="Initiatief verwijderen?"
      description={`"${initiative.title}" wordt naar de prullenbak verplaatst.`}
    >
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>
          Annuleren
        </Button>
        <Button
          type="button"
          variant="danger"
          onClick={onConfirm}
          disabled={isPending}
          leftIcon={<Trash2 size={14} />}
        >
          Verwijderen
        </Button>
      </div>
    </Dialog>
  );
}

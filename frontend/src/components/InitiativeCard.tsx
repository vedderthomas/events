import { motion } from "framer-motion";
import { Beaker, Sparkles, User } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Pill } from "@/components/ui/Pill";
import type { Initiative } from "@/lib/types";

const statusLabel: Record<string, string> = {
  active: "Actief",
  completed: "Afgerond",
  paused: "Gepauzeerd",
};
const statusTone: Record<string, "success" | "warn" | "neutral"> = {
  active: "success",
  completed: "neutral",
  paused: "warn",
};

interface Props {
  initiative: Initiative;
  onClick?: () => void;
}

export function InitiativeCard({ initiative, onClick }: Props) {
  const trackColor = initiative.track?.color ?? "#6366f1";
  const learningCount = initiative.learnings?.length ?? 0;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="group relative w-full text-left bg-white border border-ink-200 overflow-hidden hover:border-brand-500 hover:shadow-lift transition focus:outline-none"
    >
      <span
        aria-hidden
        className="absolute left-0 top-0 bottom-0 w-1.5"
        style={{ background: trackColor }}
      />

      <div className="pl-5 pr-5 py-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            {initiative.track && (
              <Pill tone="track" color={trackColor}>
                {initiative.track.name}
              </Pill>
            )}
            <span className="inline-flex items-center gap-1 bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
              <Beaker size={10} />
              Initiatief
            </span>
          </div>
          <Pill tone={statusTone[initiative.status]}>
            {statusLabel[initiative.status]}
          </Pill>
        </div>

        <h3 className="text-base font-bold text-brand-800 leading-snug line-clamp-2">
          {initiative.title}
        </h3>

        {initiative.description && (
          <p className="mt-1.5 text-xs text-ink-600 leading-relaxed line-clamp-3">
            {initiative.description}
          </p>
        )}

        {learningCount > 0 && (
          <div className="mt-4 inline-flex items-center gap-1.5 bg-accent-500 px-2.5 py-1 text-xs font-bold text-brand-900">
            <Sparkles size={11} />
            {learningCount} {learningCount === 1 ? "learning" : "learnings"}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-ink-100">
          {initiative.person ? (
            <>
              <Avatar
                name={initiative.person.name}
                color={initiative.person.avatar_color}
                size="sm"
              />
              <span className="text-xs font-medium text-ink-700">
                {initiative.person.name}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500">
              <User size={14} className="text-ink-400" />
              Team-initiatief
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}

import { motion } from "framer-motion";
import { ArrowUpRight, Beaker, CalendarDays, MapPin, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Pill } from "@/components/ui/Pill";
import { fmtDate } from "@/lib/format";
import type { Learning } from "@/lib/types";

interface Props {
  learning: Learning;
  onClick?: () => void;
  size?: "md" | "lg";
}

export function LearningCard({ learning, onClick, size = "md" }: Props) {
  const event = learning.event;
  const initiative = learning.initiative;
  const track = event?.track ?? initiative?.track;
  const trackColor = track?.color ?? "#0078D2";
  const isLarge = size === "lg";
  const sourceTitle = event?.title ?? initiative?.title;
  const isInitiative = learning.initiative_id != null;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group relative w-full text-left bg-white border border-ink-200 hover:border-brand-500 hover:shadow-lift transition focus:outline-none overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ background: trackColor }}
      />

      <div className={`relative ${isLarge ? "p-7" : "p-6"}`}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            {track && (
              <Pill tone="track" color={trackColor}>
                {track.name}
              </Pill>
            )}
            {isInitiative ? (
              <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                <Beaker size={11} />
                Initiatief
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-accent-500 text-brand-900 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                <Sparkles size={11} />
                Event
              </span>
            )}
          </div>
          <ArrowUpRight
            size={18}
            className="text-ink-300 group-hover:text-brand-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition shrink-0 mt-1"
          />
        </div>

        <h3
          className={`font-extrabold tracking-tight text-brand-800 leading-snug ${
            isLarge ? "text-2xl" : "text-xl"
          }`}
        >
          {learning.title}
        </h3>

        <p
          className={`mt-3 text-ink-700 leading-relaxed whitespace-pre-wrap ${
            isLarge ? "text-base line-clamp-4" : "text-sm line-clamp-3"
          }`}
        >
          {learning.body}
        </p>

        <div className="mt-5 pt-5 border-t border-ink-100 flex items-center gap-3">
          {learning.person ? (
            <Avatar
              name={learning.person.name}
              color={learning.person.avatar_color}
              size={isLarge ? "lg" : "md"}
            />
          ) : (
            <span className="inline-flex h-9 w-9 items-center justify-center border border-dashed border-ink-300 text-ink-400 text-xs">
              ?
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-brand-800 truncate">
              {learning.person?.name ?? "Anoniem"}
            </div>
            {sourceTitle && (
              <div className="text-xs text-ink-500 truncate">{sourceTitle}</div>
            )}
          </div>
          <div className="hidden sm:flex flex-col items-end gap-0.5 text-[11px] text-ink-500 shrink-0">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={11} />
              {fmtDate(learning.submitted_at)}
            </span>
            {event?.location && (
              <span className="inline-flex items-center gap-1 truncate max-w-[140px]">
                <MapPin size={11} />
                {event.location}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.button>
  );
}

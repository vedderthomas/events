import { motion } from "framer-motion";
import { CalendarDays, MapPin, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Pill } from "@/components/ui/Pill";
import { StatusBadge } from "./StatusBadge";
import { fmtDate } from "@/lib/format";
import type { Event } from "@/lib/types";

interface Props {
  event: Event;
  onClick?: () => void;
}

export function EventCard({ event, onClick }: Props) {
  const trackColor = event.track?.color ?? "#94a3b8";
  const learningCount = event.learnings?.length ?? 0;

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
          {event.track && (
            <Pill tone="track" color={trackColor}>
              {event.track.name}
            </Pill>
          )}
          <StatusBadge status={event.status} hasDebrief={event.has_learnings} />
        </div>

        <h3 className="text-base font-bold text-brand-800 leading-snug line-clamp-2">
          {event.title}
        </h3>

        {event.description && (
          <p className="mt-1.5 text-xs text-ink-600 leading-relaxed line-clamp-2">
            {event.description}
          </p>
        )}

        {event.topics && event.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {event.topics.slice(0, 4).map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700"
              >
                {topic}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center gap-3 text-xs text-ink-600">
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={14} />
            {fmtDate(event.starts_at)}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} />
              {event.location}
            </span>
          )}
        </div>

        {learningCount > 0 && (
          <div className="mt-4 inline-flex items-center gap-1.5 bg-accent-500 px-2.5 py-1 text-xs font-bold text-brand-900">
            <Sparkles size={11} />
            {learningCount} {learningCount === 1 ? "learning" : "learnings"}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-ink-100">
          {event.person ? (
            <>
              <Avatar
                name={event.person.name}
                color={event.person.avatar_color}
                size="sm"
              />
              <span className="text-xs font-medium text-ink-700">
                {event.person.name}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500">
              <span className="inline-flex h-6 w-6 items-center justify-center border border-dashed border-ink-300 text-ink-400">
                ?
              </span>
              Nog niemand toegewezen
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}

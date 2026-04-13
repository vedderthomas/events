import { motion } from "framer-motion";
import { ExternalLink, Globe } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { fmtDate } from "@/lib/format";
import type { NewsItem } from "@/lib/types";

interface Props {
  item: NewsItem;
}

export function NewsCard({ item }: Props) {
  const trackColor = item.track?.color ?? "#0078D2";

  return (
    <motion.a
      href={item.source_url}
      target="_blank"
      rel="noreferrer"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group relative block w-full text-left bg-white border border-ink-200 overflow-hidden hover:border-brand-500 hover:shadow-lift transition focus:outline-none no-underline"
    >
      {item.image_url && (
        <div className="relative h-40 overflow-hidden bg-ink-100">
          <img
            src={item.image_url}
            alt=""
            className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>
      )}

      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: trackColor }}
      />

      <div className="p-5">
        <div className="flex items-center gap-2 flex-wrap mb-3">
          {item.track && (
            <Pill tone="track" color={trackColor}>
              {item.track.name}
            </Pill>
          )}
          <span className="inline-flex items-center gap-1 bg-ink-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink-600">
            <Globe size={10} />
            {item.source_name}
          </span>
        </div>

        <h3 className="text-base font-bold text-brand-800 leading-snug line-clamp-2 group-hover:text-brand-600 transition">
          {item.title}
        </h3>

        {item.summary && (
          <p className="mt-2 text-xs text-ink-600 leading-relaxed line-clamp-3">
            {item.summary}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between text-xs text-ink-500">
          {item.published_at && (
            <span>{fmtDate(item.published_at)}</span>
          )}
          <span className="inline-flex items-center gap-1 text-brand-600 font-semibold group-hover:translate-x-0.5 transition">
            Lees meer
            <ExternalLink size={12} />
          </span>
        </div>
      </div>
    </motion.a>
  );
}

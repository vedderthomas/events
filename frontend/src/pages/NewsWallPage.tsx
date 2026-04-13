import { useState } from "react";
import { motion } from "framer-motion";
import { Newspaper, RefreshCw, Inbox } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { NewsCard } from "@/components/NewsCard";
import { useNews, useRefreshNews, useTracks } from "@/lib/queries";
import { cn } from "@/lib/cn";

export function NewsWallPage() {
  const [trackId, setTrackId] = useState<number | null>(null);
  const { data: tracks } = useTracks();
  const { data: news, isPending } = useNews(trackId);
  const refresh = useRefreshNews();

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden bg-gradient-to-br from-brand-800 to-brand-600 text-white p-8 md:p-10"
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)",
          }}
        />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-accent-500 text-black px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            <Newspaper size={12} />
            News Wall
          </div>
          <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Tech nieuws voor de Hub
          </h1>
          <p className="mt-3 text-lg text-white/90 max-w-2xl">
            De laatste ontwikkelingen op het gebied van AI, automatisering, digitale overheid
            en meer — automatisch samengesteld ter inspiratie.
          </p>
          <div className="mt-6">
            <Button
              variant="secondary"
              leftIcon={<RefreshCw size={14} className={refresh.isPending ? "animate-spin" : ""} />}
              onClick={() => refresh.mutate()}
              disabled={refresh.isPending}
              className="bg-white/20 border-white/30 text-white hover:bg-white/30"
            >
              {refresh.isPending ? "Ophalen..." : "Nieuws verversen"}
            </Button>
            {refresh.isSuccess && refresh.data && (
              <span className="ml-3 text-sm text-white/70">
                {refresh.data.fetched} nieuwe artikelen opgehaald
              </span>
            )}
          </div>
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
            {news?.length ?? 0} artikelen
          </span>
        </div>
      </Card>

      {isPending ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : !news || news.length === 0 ? (
        <EmptyState
          icon={<Inbox size={22} />}
          title="Nog geen nieuws"
          description="Klik op 'Nieuws verversen' om de laatste artikelen op te halen."
          action={
            <Button
              leftIcon={<RefreshCw size={14} />}
              onClick={() => refresh.mutate()}
              disabled={refresh.isPending}
            >
              Nieuws ophalen
            </Button>
          }
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {news.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </motion.div>
      )}
    </div>
  );
}

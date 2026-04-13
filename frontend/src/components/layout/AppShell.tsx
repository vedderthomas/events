import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Beaker, Calendar, Home, Newspaper, Sparkles, Trash2 } from "lucide-react";
import { TrashDialog } from "@/components/TrashDialog";
import { useDeletedEvents } from "@/lib/queries";
import { cn } from "@/lib/cn";

export function AppShell() {
  const { data: deletedEvents } = useDeletedEvents();
  const [trashOpen, setTrashOpen] = useState(false);
  const trashCount = deletedEvents?.length ?? 0;

  return (
    <div className="min-h-screen bg-white text-ink-900">
      {/* UWV header — navy top + witte sub-balk met nav */}
      <header className="sticky top-0 z-40">
        {/* Bovenste balk: navy met logo */}
        <div className="bg-brand-800 text-white">
          <div className="mx-auto max-w-6xl px-6 h-14 flex items-center gap-6">
            <NavLink to="/" className="flex items-center gap-3 font-bold no-underline">
              <span className="inline-flex h-9 w-9 items-center justify-center bg-white text-brand-800 text-base font-extrabold">
                U
              </span>
              <span className="text-base tracking-tight text-white">
                Innovatie Hub
              </span>
            </NavLink>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTrashOpen(true)}
                className="relative px-2 py-1 text-white/85 hover:text-white transition focus:outline-none"
                title="Prullenbak"
              >
                <Trash2 size={18} />
                {trashCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center bg-accent-500 text-brand-900 px-1 text-[10px] font-extrabold">
                    {trashCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Witte nav-bar */}
        <div className="bg-white border-b border-ink-200">
          <div className="mx-auto max-w-6xl px-6 h-12 flex items-center">
            <nav className="flex items-stretch h-full">
              <NavItem to="/" icon={<Home size={16} />} label="Overzicht" end />
              <NavItem to="/events" icon={<Calendar size={16} />} label="Events" />
              <NavItem to="/initiatieven" icon={<Beaker size={16} />} label="Initiatieven" />
              <NavItem to="/learnings" icon={<Sparkles size={16} />} label="Learnings" />
              <NavItem to="/nieuws" icon={<Newspaper size={16} />} label="Nieuws" />
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 animate-fade-in">
        <Outlet />
      </main>

      <footer className="border-t-4 border-brand-800 bg-white mt-16">
        <div className="mx-auto max-w-6xl px-6 py-6 text-center text-xs text-ink-600">
          UWV team · jaarlijks leerdoel: ieder teamlid bezoekt minimaal één event en koppelt terug.
        </div>
      </footer>

      <TrashDialog open={trashOpen} onClose={() => setTrashOpen(false)} />
    </div>
  );
}

function NavItem({
  to,
  icon,
  label,
  end,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  end?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "inline-flex items-center gap-2 px-4 h-full text-sm font-bold no-underline transition border-b-4",
          isActive
            ? "text-brand-800 border-accent-500"
            : "text-ink-700 border-transparent hover:text-brand-500 hover:border-brand-200",
        )
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}

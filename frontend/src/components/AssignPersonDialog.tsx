import { useState } from "react";
import { Check, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { usePeople, useUpdateEvent } from "@/lib/queries";
import type { Event } from "@/lib/types";

interface Props {
  event: Event;
  open: boolean;
  onClose: () => void;
}

export function AssignPersonDialog({ event, open, onClose }: Props) {
  const { data: people, isPending } = usePeople();
  const update = useUpdateEvent(event.id);
  const [selected, setSelected] = useState<number | null>(event.person_id);

  async function save() {
    if (selected == null) return;
    await update.mutateAsync({ person_id: selected });
    onClose();
  }

  async function clear() {
    await update.mutateAsync({ person_id: null });
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="md"
      title="Wie gaat hier naartoe?"
      description="Kies een teamlid of laat het event ongewezen."
    >
      {isPending ? (
        <div className="space-y-2">
          <div className="h-12 animate-pulse rounded-xl bg-ink-100" />
          <div className="h-12 animate-pulse rounded-xl bg-ink-100" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[50vh] overflow-y-auto pr-1">
            {people?.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  selected === p.id
                    ? "border-brand-500 bg-brand-50 ring-4 ring-brand-100"
                    : "border-ink-200 hover:border-ink-300 hover:bg-ink-50"
                }`}
              >
                <Avatar name={p.name} color={p.avatar_color} size="md" />
                <span className="font-semibold text-ink-900 truncate flex-1">
                  {p.name}
                </span>
                {selected === p.id && (
                  <Check size={16} className="text-brand-600 shrink-0" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2">
            {event.person_id != null && (
              <Button
                type="button"
                variant="ghost"
                onClick={clear}
                disabled={update.isPending}
              >
                Wissel niemand toe
              </Button>
            )}
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Annuleren
              </Button>
              <Button
                type="button"
                onClick={save}
                disabled={selected == null || update.isPending}
                leftIcon={<UserPlus size={14} />}
              >
                Toewijzen
              </Button>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}

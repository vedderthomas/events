import { useState, type FormEvent } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCreateEvent, usePeople, useTracks } from "@/lib/queries";
import type { Event } from "@/lib/types";

interface Props {
  onSuccess?: (event: Event) => void;
  onCancel?: () => void;
}

export function EventForm({ onSuccess, onCancel }: Props) {
  const { data: tracks } = useTracks();
  const { data: people } = usePeople();
  const create = useCreateEvent();

  const today = new Date();
  today.setHours(9, 0, 0, 0);
  const defaultStart = today.toISOString().slice(0, 16);

  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState(defaultStart);
  const [trackId, setTrackId] = useState<number | "">("");
  const [personId, setPersonId] = useState<number | "">("");
  const [location, setLocation] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !startsAt || !trackId) {
      setError("Vul titel, datum en thema in.");
      return;
    }
    try {
      const result = await create.mutateAsync({
        title: title.trim(),
        starts_at: new Date(startsAt).toISOString(),
        track_id: Number(trackId),
        person_id: personId === "" ? null : Number(personId),
        location: location.trim() || null,
        url: url.trim() || null,
      });
      onSuccess?.(result);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Titel" required>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Bv. PyData Amsterdam 2026"
          required
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Datum" required>
          <Input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
        </Field>

        <Field label="Wie gaat? (optioneel)">
          <Select
            value={personId}
            onChange={(e) =>
              setPersonId(e.target.value === "" ? "" : Number(e.target.value))
            }
          >
            <option value="">— nog niemand toewijzen —</option>
            {people?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Thema" required>
        <Select
          value={trackId}
          onChange={(e) => setTrackId(Number(e.target.value))}
          required
        >
          <option value="">— kies —</option>
          {tracks?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Locatie">
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Bv. Amsterdam, online"
          />
        </Field>
        <Field label="Link">
          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
          />
        </Field>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Annuleren
          </Button>
        )}
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Bezig…" : "Toevoegen"}
        </Button>
      </div>
    </form>
  );
}

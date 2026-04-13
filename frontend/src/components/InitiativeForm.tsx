import { useState, type FormEvent } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCreateInitiative, usePeople, useTracks } from "@/lib/queries";
import type { Initiative } from "@/lib/types";

interface Props {
  onSuccess?: (initiative: Initiative) => void;
  onCancel?: () => void;
}

export function InitiativeForm({ onSuccess, onCancel }: Props) {
  const { data: tracks } = useTracks();
  const { data: people } = usePeople();
  const create = useCreateInitiative();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [trackId, setTrackId] = useState<number | "">("");
  const [personId, setPersonId] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Vul een titel in.");
      return;
    }
    try {
      const result = await create.mutateAsync({
        title: title.trim(),
        description: description.trim() || null,
        track_id: trackId === "" ? null : Number(trackId),
        person_id: personId === "" ? null : Number(personId),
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
          placeholder="Bv. Chatbot-prototype burgerportaal"
          required
        />
      </Field>

      <Field label="Beschrijving">
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Wat houdt dit initiatief in?"
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Thema">
          <Select
            value={trackId}
            onChange={(e) => setTrackId(e.target.value === "" ? "" : Number(e.target.value))}
          >
            <option value="">— geen thema —</option>
            {tracks?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Trekker">
          <Select
            value={personId}
            onChange={(e) => setPersonId(e.target.value === "" ? "" : Number(e.target.value))}
          >
            <option value="">— team-initiatief —</option>
            {people?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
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
          {create.isPending ? "Bezig..." : "Toevoegen"}
        </Button>
      </div>
    </form>
  );
}

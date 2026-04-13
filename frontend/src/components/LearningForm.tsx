import { useState, type FormEvent } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAddLearning, useAddInitiativeLearning, usePeople } from "@/lib/queries";

interface Props {
  eventId?: number;
  initiativeId?: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function LearningForm({ eventId, initiativeId, onSuccess, onCancel }: Props) {
  const addEvent = useAddLearning(eventId ?? 0);
  const addInitiative = useAddInitiativeLearning(initiativeId ?? 0);
  const add = eventId ? addEvent : addInitiative;
  const { data: people } = usePeople();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [personId, setPersonId] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !body.trim()) {
      setError("Vul de titel en de uitleg in.");
      return;
    }
    try {
      await add.mutateAsync({
        title: title.trim(),
        body: body.trim(),
        person_id: personId === "" ? null : Number(personId),
      });
      setTitle("");
      setBody("");
      setPersonId("");
      onSuccess?.();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="In een zin: wat was de belangrijkste take-away?" required>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Bv. Graph-RAG voor fraudedetectie"
          required
          autoFocus
        />
      </Field>

      <Field label="Korte uitwerking voor het team" required>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Wat heb je geleerd? Wat kan het team hiermee?"
          required
          rows={5}
        />
      </Field>

      <Field label="Wie schrijft dit? (optioneel)">
        <Select
          value={personId}
          onChange={(e) =>
            setPersonId(e.target.value === "" ? "" : Number(e.target.value))
          }
        >
          <option value="">— anoniem —</option>
          {people?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </Field>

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
        <Button type="submit" disabled={add.isPending}>
          {add.isPending ? "Opslaan..." : "Toevoegen"}
        </Button>
      </div>
    </form>
  );
}

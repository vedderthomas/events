import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type {
  Event,
  EventStatus,
  Initiative,
  InitiativeStatus,
  Learning,
  NewEvent,
  NewInitiative,
  NewsItem,
  Overview,
  Person,
  Track,
} from "./types";

export const qk = {
  people: ["people"] as const,
  tracks: ["tracks"] as const,
  overview: ["overview"] as const,
  learnings: ["learnings"] as const,
  events: (filters?: Record<string, string | number | undefined>) =>
    ["events", filters ?? {}] as const,
  event: (id: number) => ["events", id] as const,
  initiatives: ["initiatives"] as const,
  initiative: (id: number) => ["initiatives", id] as const,
  news: ["news"] as const,
};

// ---- people / tracks ----
export function usePeople() {
  return useQuery({
    queryKey: qk.people,
    queryFn: () => api.get<Person[]>("/api/people"),
  });
}

export function useCreatePerson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; avatar_color?: string }) =>
      api.post<Person>("/api/people", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.people });
    },
  });
}

export function useTracks() {
  return useQuery({
    queryKey: qk.tracks,
    queryFn: () => api.get<Track[]>("/api/tracks"),
  });
}

// ---- overview ----
export function useOverview() {
  return useQuery({
    queryKey: qk.overview,
    queryFn: () => api.get<Overview>("/api/overview"),
  });
}

// ---- events ----
export interface EventFilters {
  person_id?: string;
  track_id?: number;
  status?: EventStatus;
  has_learnings?: boolean;
  deleted?: boolean;
  sort?: "starts_at_asc" | "starts_at_desc" | "deleted_desc";
}

export function useEvents(filters: EventFilters = {}) {
  const params = new URLSearchParams();
  if (filters.person_id) params.set("person_id", filters.person_id);
  if (filters.track_id != null) params.set("track_id", String(filters.track_id));
  if (filters.status) params.set("status", filters.status);
  if (filters.has_learnings != null) params.set("has_learnings", String(filters.has_learnings));
  if (filters.deleted) params.set("deleted", "true");
  if (filters.sort) params.set("sort", filters.sort);
  const qs = params.toString();
  return useQuery({
    queryKey: qk.events(filters as Record<string, string | number>),
    queryFn: () => api.get<Event[]>(`/api/events${qs ? `?${qs}` : ""}`),
  });
}

export function useDeletedEvents() {
  return useEvents({ deleted: true, sort: "deleted_desc" });
}

export function useRestoreEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.post<Event>(`/api/events/${id}/restore`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

// ---- initiatives ----
export interface InitiativeFilters {
  track_id?: number;
  status?: InitiativeStatus;
  deleted?: boolean;
}

export function useInitiatives(filters: InitiativeFilters = {}) {
  const params = new URLSearchParams();
  if (filters.track_id != null) params.set("track_id", String(filters.track_id));
  if (filters.status) params.set("status", filters.status);
  if (filters.deleted) params.set("deleted", "true");
  const qs = params.toString();
  return useQuery({
    queryKey: [...qk.initiatives, filters],
    queryFn: () => api.get<Initiative[]>(`/api/initiatives${qs ? `?${qs}` : ""}`),
  });
}

export function useInitiative(id: number | null) {
  return useQuery({
    queryKey: qk.initiative(id ?? -1),
    queryFn: () => api.get<Initiative>(`/api/initiatives/${id}`),
    enabled: id != null,
  });
}

export function useCreateInitiative() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: NewInitiative) => api.post<Initiative>("/api/initiatives", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.initiatives });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

export function useUpdateInitiative(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<Initiative>) => api.patch<Initiative>(`/api/initiatives/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.initiatives });
    },
  });
}

export function useDeleteInitiative() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/initiatives/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.initiatives });
    },
  });
}

export function useAddInitiativeLearning(initiativeId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { title: string; body: string; person_id?: number | null }) =>
      api.post<Learning>(`/api/initiatives/${initiativeId}/learnings`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.initiative(initiativeId) });
      qc.invalidateQueries({ queryKey: qk.initiatives });
      qc.invalidateQueries({ queryKey: qk.learnings });
    },
  });
}

// ---- learnings ----
export function useLearnings(limit = 100) {
  return useQuery({
    queryKey: [...qk.learnings, limit],
    queryFn: () => api.get<Learning[]>(`/api/learnings?limit=${limit}`),
  });
}

export function useAddLearning(eventId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { title: string; body: string; person_id?: number | null }) =>
      api.post<Learning>(`/api/events/${eventId}/learnings`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.event(eventId) });
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.learnings });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

export function useDeleteLearning() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/learnings/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.initiatives });
      qc.invalidateQueries({ queryKey: qk.learnings });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

export function useEvent(id: number | null) {
  return useQuery({
    queryKey: qk.event(id ?? -1),
    queryFn: () => api.get<Event>(`/api/events/${id}`),
    enabled: id != null,
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: NewEvent) => api.post<Event>("/api/events", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

export function useUpdateEvent(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<Event>) => api.patch<Event>(`/api/events/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

export function useDeleteEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/events/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

export function useMarkAttended() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.post<Event>(`/api/events/${id}/attend`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: qk.overview });
    },
  });
}

// ---- news ----
export function useNews(trackId?: number | null) {
  const params = new URLSearchParams();
  if (trackId != null) params.set("track_id", String(trackId));
  const qs = params.toString();
  return useQuery({
    queryKey: [...qk.news, trackId ?? "all"],
    queryFn: () => api.get<NewsItem[]>(`/api/news${qs ? `?${qs}` : ""}`),
  });
}

export function useRefreshNews() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<{ fetched: number }>("/api/news/refresh"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.news });
    },
  });
}

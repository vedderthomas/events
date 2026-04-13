// Mirrors backend pydantic schemas

export type EventStatus = "planned" | "attended" | "cancelled";
export type InitiativeStatus = "active" | "completed" | "paused";

export interface Person {
  id: number;
  name: string;
  email?: string | null;
  avatar_color: string;
  is_active: boolean;
}

export interface Track {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  color: string;
  sort_order: number;
  keywords: string[];
}

export interface Initiative {
  id: number;
  title: string;
  description?: string | null;
  track_id?: number | null;
  person_id?: number | null;
  status: InitiativeStatus;
  started_at?: string | null;
  ended_at?: string | null;
  person?: Person | null;
  track?: Track | null;
  learnings: Learning[];
  has_learnings: boolean;
  deleted_at?: string | null;
}

export interface NewInitiative {
  title: string;
  description?: string | null;
  track_id?: number | null;
  person_id?: number | null;
  started_at?: string | null;
  ended_at?: string | null;
}

export interface Learning {
  id: number;
  event_id?: number | null;
  initiative_id?: number | null;
  person_id?: number | null;
  title: string;
  body: string;
  submitted_at: string;
  person?: Person | null;
  event?: { id: number; title: string; starts_at: string; location?: string | null; track?: Track | null } | null;
  initiative?: { id: number; title: string; track?: Track | null } | null;
}

export interface NewsItem {
  id: number;
  title: string;
  summary?: string | null;
  source_url: string;
  source_name: string;
  image_url?: string | null;
  published_at?: string | null;
  track_id?: number | null;
  track?: Track | null;
  fetched_at: string;
}

export interface Event {
  id: number;
  person_id: number | null;
  title: string;
  description?: string | null;
  topics: string[];
  starts_at: string;
  ends_at?: string | null;
  location?: string | null;
  url?: string | null;
  track_id?: number | null;
  status: EventStatus;
  person?: Person | null;
  track?: Track | null;
  learnings: Learning[];
  has_learnings: boolean;
  deleted_at?: string | null;
}

export interface PersonProgress {
  person: Person;
  total_events: number;
  attended_events: number;
  debriefed_events: number;
  goal_met: boolean;
}

export interface TrackCount extends Track {
  event_count: number;
  debriefed_count: number;
}

export interface Overview {
  me: Person | null;
  year: number;
  team_size: number;
  goal_met_count: number;
  goal_met_pct: number;
  total_events: number;
  attended_events: number;
  debriefed_events: number;
  upcoming_events: Event[];
  recent_debriefs: Event[];
  tracks_with_counts: TrackCount[];
  person_progress: PersonProgress[];
}

export interface NewEvent {
  title: string;
  description?: string | null;
  starts_at: string;
  ends_at?: string | null;
  location?: string | null;
  url?: string | null;
  track_id?: number | null;
  person_id?: number | null;
}

export interface DebriefPayload {
  debrief_title: string;
  debrief_body: string;
}

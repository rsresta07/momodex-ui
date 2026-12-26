export interface MomoSpot {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  price_range: string;
  description: string;
  specialty_type: string;
  momo_types: string[];
  meat_types: string[];
  /** Critic scores, from the newest review. */
  official_score: number;
  official_achar: number;
  official_size: number;
  official_value: number;
  official_notes: string;
  /** Average of each person's newest rating. */
  audience_score: number;
  total_audience_count: number;
  /** Only on the page of one spot; newest visit first. */
  reviews?: Review[];
  created_at: string;
}

export type NewSpot = Pick<
  MomoSpot,
  | 'name' | 'address' | 'city' | 'latitude' | 'longitude' | 'price_range' | 'description' | 'specialty_type'
  | 'momo_types' | 'meat_types' | 'official_score' | 'official_achar' | 'official_size' | 'official_value' | 'official_notes'
>;

/** One visit of the critic. */
export interface Review {
  id: string;
  score: number;
  achar: number;
  size: number;
  value: number;
  notes: string;
  reason: string;
  visited_on: string;
}

/** visited_on is YYYY-MM-DD; empty means today. */
export type NewReview = Omit<Review, 'id'>;

export interface Rating {
  id: string;
  user_name: string;
  score: number;
  comment: string;
  created_at: string;
  /** Set once the same person rated the spot again; it no longer counts. */
  replaced_at: string | null;
}

export interface Page<T> {
  items: T[];
  has_more: boolean;
}

export interface Place {
  name: string;
  city: string;
  latitude: number;
  longitude: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  avatar_url?: string;
}

export type NotificationKind = 'spots' | 'reviews' | 'ratings';

export interface AppNotification {
  id: string;
  category: NotificationKind;
  title: string;
  body: string;
  url: string;
  read_at: string | null;
  created_at: string;
}

export interface NotificationPref {
  category: NotificationKind;
  push_enabled: boolean;
}

/** What the browser needs to register with Firebase. None of it is secret. */
export interface PushConfig {
  enabled: boolean;
  config: { api_key: string; project_id: string; messaging_sender_id: string; app_id: string; vapid_key: string };
}

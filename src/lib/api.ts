import {
  AppNotification, MomoSpot, NewReview, NewSpot, NotificationPref, Page, Place, PushConfig, Rating, Review, User,
} from '@/types';

// next.config.ts forwards /api to the Go server, so the session cookie is sent by itself.
const API_BASE = '/api/v1';

/** Reads `data` from an answer, or throws the API's own message. */
async function readData<T>(res: Response, fallback: string): Promise<T> {
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error(json?.error || fallback);
  return json.data;
}

/** The signed-in user, or null. */
export async function fetchMe(): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, { cache: 'no-store' });
    if (res.status === 401) return null;
    return await readData<User>(res, 'Could not load your account');
  } catch (err) {
    console.error('API Error fetchMe:', err);
    return null;
  }
}

/** Empty when the server has no Google client ID yet. */
export async function fetchGoogleClientId(): Promise<string> {
  const res = await fetch(`${API_BASE}/auth/config`, { cache: 'no-store' });
  const config = await readData<{ google_client_id?: string }>(res, 'Cannot reach the server.');
  return config.google_client_id ?? '';
}

/** Trades the ID token from Google's button for a session cookie; creates the account the first time. */
export async function loginWithGoogle(credential: string): Promise<User> {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  return readData<User>(res, 'Google sign-in did not work. Please try again.');
}

/** True when the server ended the session. */
export async function logout(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/logout`, { method: 'POST' });
    return res.ok;
  } catch (err) {
    console.error('API Error logout:', err);
    return false;
  }
}

export async function fetchSpots(params?: { city?: string; search?: string; specialty?: string; sort?: string }): Promise<MomoSpot[]> {
  try {
    const query = new URLSearchParams();
    if (params?.city) query.append('city', params.city);
    if (params?.search) query.append('search', params.search);
    if (params?.specialty) query.append('specialty', params.specialty);
    if (params?.sort) query.append('sort', params.sort);

    const res = await fetch(`${API_BASE}/spots?${query.toString()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch momo spots');
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('API Error fetchSpots:', err);
    return [];
  }
}

export async function fetchSpotById(idOrSlug: string): Promise<MomoSpot | null> {
  try {
    const res = await fetch(`${API_BASE}/spots/${idOrSlug}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error('API Error fetchSpotById:', err);
    return null;
  }
}

export async function fetchLeaderboard(): Promise<MomoSpot[]> {
  try {
    const res = await fetch(`${API_BASE}/leaderboard`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch leaderboard');
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('API Error fetchLeaderboard:', err);
    return [];
  }
}

async function send<T>(method: 'POST' | 'PUT', path: string, body: unknown, fallback: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
  return readData<T>(res, fallback);
}

async function get<T>(path: string, fallback: string): Promise<T> {
  return readData<T>(await fetch(`${API_BASE}${path}`, { cache: 'no-store' }), fallback);
}

// The calls below throw an Error whose message can be shown to the person.

export const createSpot = (spot: NewSpot) => send<MomoSpot>('POST', '/spots', spot, 'Could not save the spot.');

export const addReview = (spotId: string, review: NewReview) =>
  send<Review>('POST', `/spots/${spotId}/reviews`, review, 'Could not save the review.');

export const fetchRatings = (spotId: string, page = 1) =>
  get<Page<Rating>>(`/spots/${spotId}/ratings?page=${page}`, 'Could not load the ratings.');

export const addRating = (spotId: string, score: number, comment: string) =>
  send<Rating>('POST', `/spots/${spotId}/ratings`, { score, comment }, 'Could not post your rating.');

/** Call this only when the person asks for it: the map service forbids searching while they type. */
export const searchPlaces = (text: string) =>
  get<Place[]>(`/places?q=${encodeURIComponent(text)}`, 'Place search did not work.');

export const getPushConfig = () => get<PushConfig>('/notifications/push/config', 'Could not reach the server.');
export const subscribePush = (token: string, device_type: string) =>
  send('POST', '/notifications/push/subscribe', { token, device_type }, 'Could not turn notifications on.');
export const unsubscribePush = (token: string) =>
  send('POST', '/notifications/push/unsubscribe', { token }, 'Could not turn notifications off.');
export const sendTestPush = () => send('POST', '/notifications/push/test', null, 'Could not send the test.');
export const fetchNotifications = (page = 1) =>
  get<Page<AppNotification>>(`/notifications?page=${page}`, 'Could not load your notifications.');
export const fetchUnreadCount = async () =>
  (await get<{ count: number }>('/notifications/unread-count', 'Could not load your notifications.')).count;
/** Marks one notification read, or all without an id. */
export const markNotificationsRead = (id?: string) =>
  send('POST', id ? `/notifications/${encodeURIComponent(id)}/read` : '/notifications/read-all', null, 'Could not save that.');
export const fetchNotificationPrefs = () =>
  get<NotificationPref[]>('/notifications/preferences', 'Could not load your choices.');
export const setNotificationPref = (pref: NotificationPref) =>
  send('PUT', '/notifications/preferences', pref, 'Could not save that.');

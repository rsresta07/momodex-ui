import { MomoSpot, Comment, User } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('momodex_token');
}

export function setAuthSession(token: string, user: User) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('momodex_token', token);
  localStorage.setItem('momodex_user', JSON.stringify(user));
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem('momodex_user');
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('momodex_token');
  localStorage.removeItem('momodex_user');
}

export async function loginWithDemo(email: string, name: string, role: 'admin' | 'user'): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, role }),
    });
    if (!res.ok) throw new Error('Demo login failed');
    const json = await res.json();
    setAuthSession(json.token, json.user);
    return json.user;
  } catch (err) {
    console.error('API Error loginWithDemo:', err);
    return null;
  }
}

export async function loginWithGoogle(credential: string): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    if (!res.ok) throw new Error('Google authentication failed');
    const json = await res.json();
    setAuthSession(json.token, json.user);
    return json.user;
  } catch (err) {
    console.error('API Error loginWithGoogle:', err);
    return null;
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

export async function createSpot(data: Partial<MomoSpot>): Promise<MomoSpot | null> {
  try {
    const token = getToken();
    const res = await fetch(`${API_BASE}/spots`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || 'Failed to create momo spot');
    }
    const json = await res.json();
    return json.data;
  } catch (err: any) {
    console.error('API Error createSpot:', err);
    alert(err.message || 'Failed to add spot. Admin credentials required.');
    return null;
  }
}

export async function submitComment(data: { spot_id: string; user_name?: string; user_score: number; comment_text: string }): Promise<Comment | null> {
  try {
    const token = getToken();
    const res = await fetch(`${API_BASE}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || 'Failed to submit comment');
    }
    const json = await res.json();
    return json.data;
  } catch (err: any) {
    console.error('API Error submitComment:', err);
    alert(err.message || 'Failed to post comment. Authentication required.');
    return null;
  }
}

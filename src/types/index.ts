export interface MomoSpot {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  price_range: string;
  image_url: string;
  description: string;
  official_score: number;
  official_achar: number;
  official_size: number;
  official_value: number;
  official_notes?: string;
  audience_score: number;
  total_audience_count: number;
  specialty_type: string;
  momo_type?: string;
  meat_type?: string;
  comments?: Comment[];
  created_at?: string;
}

export interface Comment {
  id: string;
  spot_id: string;
  user_name: string;
  user_score: number; // 0.0 - 5.0 audience comment score
  comment_text: string;
  created_at: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  avatar_url?: string;
}

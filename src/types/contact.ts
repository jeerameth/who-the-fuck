export interface Contact {
  id: string;
  created_at: string;
  user_id: string | null;
  image_url: string | null;
  linkedin_url: string | null;
  raw_note: string | null;
  name: string | null;
  role: string | null;
  company: string | null;
  key_insight: string | null;
  ai_status: 'pending' | 'complete' | 'failed';
}

export interface ContactInsert {
  user_id?: string | null;
  image_url?: string | null;
  linkedin_url?: string | null;
  raw_note?: string | null;
  name?: string | null;
  role?: string | null;
  company?: string | null;
  key_insight?: string | null;
  ai_status?: 'pending' | 'complete' | 'failed';
}

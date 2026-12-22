import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } }
);

export const VERIFICATION_BUCKET = process.env.SUPABASE_VERIFICATION_BUCKET!;
export const LISTING_BUCKET = process.env.SUPABASE_LISTING_BUCKET!;
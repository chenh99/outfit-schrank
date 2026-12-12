import { createClient } from "@supabase/supabase-js";

// Slice 1: ein gemeinsamer Schrank ohne Login – darum reicht der Publishable Key, ohne Sitzung.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);

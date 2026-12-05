import { createClient } from "@supabase/supabase-js";

export const UPLOAD_API_URL = process.env.REACT_APP_UPLOAD_API_URL;
export const SUPABASE_URL   = process.env.REACT_APP_SUPABASE_URL;
export const SUPABASE_KEY   = process.env.REACT_APP_SUPABASE_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

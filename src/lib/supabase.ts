import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Inicializace Supabase klienta.
 * 
 * Tento klient se používá pro komunikaci s databází a autentizaci.
 * Používá environmentální proměnné definované v .env.local.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

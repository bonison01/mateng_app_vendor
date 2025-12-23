import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://bbqbqckvhkukmazgqaii.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJicWJxY2t2aGt1a21hemdxYWlpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyOTQ2MzgsImV4cCI6MjA2ODg3MDYzOH0.xYe93uJJ0V1anuKdzGz85_nqvmCFtpsvArNHz65UJQI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


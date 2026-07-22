// frontend/src/config/supabase.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl ='https://ogomzsdvlzflgxprqcnl.supabase.co'
const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9nb216c2R2bHpmbGd4cHJxY25sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NjI3ODcsImV4cCI6MjA4ODMzODc4N30.gwcrhkz4Mc0-0iX9mbcDqKdQdm25qgQuyKOCJPNPR_c'

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
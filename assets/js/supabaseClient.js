import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)


const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

window.supabaseClient = {
  supabase,
  getCurrentUser() {
    return this.supabase.auth.getUser().then(({ data: { user } }) => user);
  },
  signInWithEmail(email, password) {
    return this.supabase.auth.signInWithPassword({ email, password });
  },
  signUpWithEmail(email, password) {
    return this.supabase.auth.signUp({ email, password });
  },
  signInWithGoogle() {
    return this.supabase.auth.signInWithOAuth({ provider: 'google' });
  },
  signOut() {
    return this.supabase.auth.signOut();
  },
  onAuthStateChange(callback) {
    return this.supabase.auth.onAuthStateChange(callback);
  }
};
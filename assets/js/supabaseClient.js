const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';

const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

window.supabaseClient = {
  supabase: client,
  getCurrentUser() {
    return client.auth.getUser().then(function(result) { return result.data.user; });
  },
  signInWithEmail(email, password) {
    return client.auth.signInWithPassword({ email: email, password: password });
  },
  signUpWithEmail(email, password) {
    return client.auth.signUp({ email: email, password: password });
  },
  signInWithGoogle() {
    return client.auth.signInWithOAuth({ provider: 'google' });
  },
  signOut() {
    return client.auth.signOut();
  },
  onAuthStateChange(callback) {
    return client.auth.onAuthStateChange(callback);
  }
};
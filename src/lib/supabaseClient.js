import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
let configError = '';
try {
  if (!url || !key) throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local.');
  const parsed = new URL(url);
  if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('URL do Supabase inválida.');
  if (!key.startsWith('sb_publishable_')) {
    // Only a public publishable key or a legacy JWT explicitly marked anon.
    let role;
    try {
      const b64 = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      role = JSON.parse(atob(b64.padEnd(Math.ceil(b64.length/4)*4,'='))).role;
    } catch { throw new Error('Chave pública do Supabase inválida.'); }
    if (role !== 'anon') throw new Error('Use somente uma chave publishable ou anon no navegador.');
  }
} catch (error) { configError = error.message; }
export const configurationError = configError;
const storage = {
  getItem: key => sessionStorage.getItem(key) ?? localStorage.getItem(key),
  setItem(key, value) {
    const preference = sessionStorage.getItem('forzara_remember_me');
    const remember = preference === null ? localStorage.getItem(key) !== null : preference === 'true';
    (remember ? sessionStorage : localStorage).removeItem(key);
    (remember ? localStorage : sessionStorage).setItem(key, value);
  },
  removeItem(key) { sessionStorage.removeItem(key); localStorage.removeItem(key); },
};
export const supabase = configError ? null : createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage },
});

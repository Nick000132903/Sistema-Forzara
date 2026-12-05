import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, usuario: null, loading: true, error: null });
  const seq = useRef(0);
  const activeUid = useRef(null);
  const mounted = useRef(false);
  const sync = useCallback(async (session, { background = false } = {}) => {
    const ticket = ++seq.current;
    const user = session?.user ?? null;
    if (!user) {
      activeUid.current = null;
      if (mounted.current) setState({ user: null, usuario: null, loading: false, error: null });
      return null;
    }
    const same = activeUid.current === user.id;
    activeUid.current = user.id;
    if (mounted.current && (!same || !background)) setState({ user, usuario: null, loading: true, error: null });
    try {
      const { data, error } = await supabase.rpc('vincular_auth_usuario');
      if (error) throw error;
      if (!data?.ativo || data.auth_id !== user.id || !data.id_empresa || !['gerente','funcionario'].includes(data.tipo_perfil)) throw new Error('Seu perfil não está ativo ou não está vinculado a uma empresa. Procure o gerente.');
      if (mounted.current && ticket === seq.current) setState({ user, usuario: data, loading: false, error: null });
      return data;
    } catch (error) {
      if (mounted.current && ticket === seq.current) setState({ user, usuario: null, loading: false, error: error.message || 'Não foi possível validar seu acesso.' });
      return null;
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    let disposed = false;
    let timer;
    if (!supabase) { setState({ user: null, usuario: null, loading: false, error: 'Supabase não configurado.' }); return () => { mounted.current = false; }; }
    // Não executar chamadas assíncronas ao Supabase dentro do callback de Auth.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      clearTimeout(timer);
      if (event === 'SIGNED_OUT' || !session) { void sync(null); return; }
      timer = setTimeout(() => { if (!disposed) void sync(session, { background: event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' }); }, 0);
    });
    return () => { disposed = true; mounted.current = false; ++seq.current; clearTimeout(timer); subscription.unsubscribe(); };
  }, [sync]);
  const signIn = useCallback(async (email, password, remember = false) => {
    sessionStorage.setItem('forzara_remember_me', String(remember));
    // Uma nova escolha de persistência não deve herdar uma sessão anterior.
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    const profile = await sync(data.session);
    if (!profile) { await supabase.auth.signOut(); throw new Error('Seu perfil não está ativo ou vinculado à empresa.'); }
    return data;
  }, [sync]);
  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    sessionStorage.removeItem('forzara_remember_me');
    await sync(null);
  }, [sync]);
  const refreshUsuario = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return sync(data.session);
  }, [sync]);
  return <AuthContext.Provider value={{ ...state, signIn, signOut, refreshUsuario, isGerente: state.usuario?.tipo_perfil === 'gerente' }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const ctx = useContext(AuthContext); if (!ctx) throw new Error('AuthProvider ausente'); return ctx; }

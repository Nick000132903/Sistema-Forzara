import { supabase } from '../lib/supabaseClient';
export const authService = {
  async resetPassword(email){const {data,error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/atualizar-senha`});if(error)throw error;return data;},
};

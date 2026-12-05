import { AppProviders } from './providers/AppProviders';
import { AppRoutes } from './routes/AppRoutes';
import { configurationError } from './lib/supabaseClient';
export default function App(){
  if(configurationError) return <main className="fz-center"><img src="/images/logo-roxo.png" alt="Forzara" width="170"/><h1>Configuração necessária</h1><p>{configurationError}</p><p>Copie .env.example para .env.local, preencha as duas variáveis e reinicie o Vite.</p></main>;
  return <AppProviders><AppRoutes/></AppProviders>;
}

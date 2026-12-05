import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
export function PrivateRoute({children,manager=false}) {
  const {user,usuario,loading,error,signOut,refreshUsuario,isGerente}=useAuth();
  if(loading) return <main className="fz-center"><div className="fz-spinner"/>Validando sua sessão…</main>;
  if(!user) return <Navigate to="/login" replace/>;
  if(!usuario) return <main className="fz-center"><h1>Acesso indisponível</h1><p role="alert">{error||'Perfil não vinculado.'}</p><div className="fz-actions"><button className="fz-button" onClick={()=>refreshUsuario().catch(()=>{})}>Tentar novamente</button><button className="fz-button secondary" onClick={()=>signOut().catch(()=>{})}>Sair</button></div></main>;
  if(manager&&!isGerente) return <Navigate to="/" replace/>;
  return children;
}

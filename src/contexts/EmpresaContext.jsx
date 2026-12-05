import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabaseClient';
const EmpresaContext = createContext(null);
export function EmpresaProvider({children}) {
  const {usuario} = useAuth();
  const id = usuario?.id_empresa;
  const [state,setState] = useState({id:null,empresa:null,loading:false,error:null});
  useEffect(()=>{
    let active = true;
    if (!id) { setState({id:null,empresa:null,loading:false,error:null}); return; }
    setState({id,empresa:null,loading:true,error:null});
    supabase.from('empresa').select('id_empresa,nm_empresa,cnpj,ic_ativo').eq('id_empresa',id).single().then(({data,error})=>{
      if(active) setState({id,empresa:data??null,loading:false,error:error?.message??null});
    });
    return ()=>{active=false;};
  },[id]);
  const value=state.id===id?state:{empresa:null,loading:!!id,error:null};
  return <EmpresaContext.Provider value={value}>{children}</EmpresaContext.Provider>;
}
export function useEmpresa(){return useContext(EmpresaContext);}

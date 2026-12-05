import { supabase } from '../lib/supabaseClient';
import { createOperationJournal } from './operationJournal';
export async function checked(request){const {data,error,count}=await request;if(error)throw error;return {data,count};}
export async function rows(name,configure=q=>q){const {data}=await checked(configure(supabase.from(name).select('*')));return data??[];}
export async function one(name,configure=q=>q){const {data}=await checked(configure(supabase.from(name).select('*')).maybeSingle());return data;}
export async function page(name,{index=0,size=25,configure=q=>q}={}){const {data,count}=await checked(configure(supabase.from(name).select('*',{count:'exact'})).range(index*size,index*size+size-1));return {rows:data??[],count:count??0};}
export async function rpc(name,args){return (await checked(supabase.rpc(name,args))).data;}
export async function write(table,payload,{id,key}={}){const q=id==null?supabase.from(table).insert(payload):supabase.from(table).update(payload).eq(key,id);return (await checked(q.select().single())).data;}
export async function updateRow(table,key,id,payload){return write(table,payload,{id,key});}
export function safeSearch(v){return String(v??'').trim().replace(/[%,_*\\()]/g,' ').slice(0,80);}
export async function allRows(name,configure=q=>q){const out=[];for(let offset=0;;offset+=500){const {data}=await checked(configure(supabase.from(name).select('*')).range(offset,offset+499));out.push(...(data??[]));if(!data||data.length<500)return out;if(out.length>=100000)throw new Error('Exportação muito grande. Restrinja o período.');}}
const journal = createOperationJournal({
  storage: { getItem: k => sessionStorage.getItem(k), setItem: (k,v) => sessionStorage.setItem(k,v), removeItem: k => sessionStorage.removeItem(k) },
  invoke: rpc,
  makeUuid: () => crypto.randomUUID(),
  notify: () => window.dispatchEvent(new Event('forzara:operation')),
});
export const getPending=journal.get;
export const runOperation=journal.run;
export const resolveOperation=journal.resolve;
export const retryOperation=journal.retry;
export async function uploadSupplierPhoto(empresa,id,file,previous){if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw new Error('Selecione JPEG, PNG ou WebP de até 5 MB.');const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];const path=`empresa_${empresa}/fornecedor_${id}/${crypto.randomUUID()}.${ext}`;const storage=supabase.storage.from('fornecedores');await checked(storage.upload(path,file,{contentType:file.type,upsert:false}));try{await updateRow('fornecedor','id_fornecedor',id,{url_foto:path});}catch(error){throw new Error('Foto enviada, mas o vínculo não foi confirmado. Não envie novamente sem atualizar a tela. '+error.message);}if(previous?.startsWith(`empresa_${empresa}/fornecedor_${id}/`)&&previous!==path){const {error}=await storage.remove([previous]);if(error)console.warn('Foto anterior não removida:',error.message);}return path;}
export async function signedPhoto(path,empresa){if(!path?.startsWith(`empresa_${empresa}/`))return null;const {data}=await checked(supabase.storage.from('fornecedores').createSignedUrl(path,900));return data?.signedUrl??null;}
export async function removeSupplierPhoto(empresa,id,path){if(!path?.startsWith(`empresa_${empresa}/fornecedor_${id}/`))throw new Error('Caminho da foto inválido.');await updateRow('fornecedor','id_fornecedor',id,{url_foto:null});await checked(supabase.storage.from('fornecedores').remove([path]));}

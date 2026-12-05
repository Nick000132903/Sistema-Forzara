import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { csvText, label, qty } from './domain';
import { getPending, resolveOperation, retryOperation } from './api';
import { useAuth } from '../contexts/AuthContext';

export function useQuery(fetcher, dependencies = []) {
  const [state,setState]=useState({data:null,loading:true,error:null});
  const [revision,setRevision]=useState(0);
  const ref=useRef(fetcher); ref.current=fetcher;
  useEffect(()=>{let alive=true;setState({data:null,loading:true,error:null});Promise.resolve().then(()=>ref.current()).then(data=>{if(alive)setState({data,loading:false,error:null});},error=>{if(alive)setState({data:null,loading:false,error:error?.message||'Não foi possível carregar os dados.'});});return()=>{alive=false;};},[...dependencies,revision]); // eslint-disable-line react-hooks/exhaustive-deps
  return {...state,reload:useCallback(()=>setRevision(x=>x+1),[])};
}
export function Button({children,variant='primary',className='',type='button',...props}){return <button type={type} className={`fz-button ${variant} ${className}`} {...props}>{children}</button>;}
export function Icon({name,alt='',...props}){return <img className="fz-icon" src={`/icons/${name}.svg`} alt={alt} {...props}/>;}
export function Panel({title,subtitle,actions,children,className=''}){return <section className={`fz-panel ${className}`}>{(title||actions)&&<div className="fz-panel-head"><div>{title&&<h2>{title}</h2>}{subtitle&&<p>{subtitle}</p>}</div>{actions&&<div className="fz-actions">{actions}</div>}</div>}{children}</section>;}
export function PageHeading({eyebrow,title,description,actions}){return <div className="fz-heading"><div><span className="fz-eyebrow">{eyebrow||'Gestão Forzara'}</span><h1>{title}</h1>{description&&<p>{description}</p>}</div><div className="fz-actions">{actions}</div></div>;}
export function Notice({children,kind='info'}){return children?<div className={`fz-notice ${kind}`} role={kind==='error'?'alert':'status'}>{children}</div>:null;}
export function LoadState({query,children,empty=false}){if(query.loading)return <div className="fz-loading" role="status"><span className="fz-spinner"/>Carregando…</div>;if(query.error)return <Notice kind="error">{query.error} <Button variant="secondary" onClick={query.reload}>Tentar novamente</Button></Notice>;if(empty)return <div className="fz-empty"><Icon name="archive-roxo"/><strong>Nenhum registro encontrado</strong><span>Não há dados para os filtros selecionados.</span></div>;return children(query.data);}
export function Tag({value,children}){const cls=['normal','aprovado','nao_requer','paga','disponivel','ativo','concluido','valido','confirmado'].includes(value)?'good':['em_falta','vencido','rejeitado','cancelada','cancelado','indisponivel','atrasado'].includes(value)?'bad':['critico','pendente','vence_hoje','sem_ficha'].includes(value)?'warn':'neutral';return <span className={`fz-tag ${cls}`}>{children??label(value)}</span>;}
export function Metric({title,value,detail,icon,tone='purple'}){return <article className="fz-metric"><div className="fz-metric-top"><span>{title}</span>{icon&&<span className={`fz-metric-icon ${tone}`}><Icon name={icon}/></span>}</div><strong>{value??'—'}</strong>{detail&&<small>{detail}</small>}</article>;}
export function Table({columns,rows=[],rowKey,empty='Nenhum registro encontrado.',onRowClick}){return <div className="fz-table-wrap"><table className="fz-table"><thead><tr>{columns.map(c=><th key={c.key} className={c.numeric?'numeric':''}>{c.label}</th>)}</tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={typeof rowKey==='function'?rowKey(r):r[rowKey]??i} onClick={onRowClick?()=>onRowClick(r):undefined}>{columns.map(c=><td key={c.key} className={c.numeric?'numeric':''}>{c.render?c.render(r):r[c.key]??'—'}</td>)}</tr>):<tr><td colSpan={columns.length} className="fz-empty-cell">{empty}</td></tr>}</tbody></table></div>;}
export function Pagination({index,setIndex,count,size=25}){const pages=Math.max(1,Math.ceil(count/size));return <div className="fz-pagination"><span>{count?`${qty(index*size+1)}–${qty(Math.min(count,(index+1)*size))} de ${qty(count)}`:'0 registros'}</span><div className="fz-actions"><Button variant="secondary" disabled={index===0} onClick={()=>setIndex(x=>Math.max(0,x-1))}>Anterior</Button><span>{Math.min(index+1,pages)} / {pages}</span><Button variant="secondary" disabled={index+1>=pages} onClick={()=>setIndex(x=>x+1)}>Próxima</Button></div></div>;}
export function Field({label:caption,hint,children,className=''}){const id=useId();return <label className={`fz-field ${className}`} htmlFor={typeof children==='function'?id:undefined}><span>{caption}</span>{typeof children==='function'?children(id):children}{hint&&<small>{hint}</small>}</label>;}
export function Input({className='',...props}){return <input className={`fz-input ${className}`} {...props}/>;}
export function Select({children,className='',...props}){return <select className={`fz-input ${className}`} {...props}>{children}</select>;}
export function Textarea(props){return <textarea className="fz-input" rows={3} {...props}/>;}
export function Check({children,checked,onChange,disabled}){return <label className="fz-check"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} disabled={disabled}/>{children}</label>;}
export function Modal({title,description,onClose,children,wide=false,busy=false}){
  const ref=useRef(null);const id=useId();const prev=useRef(null);const closeRef=useRef(onClose);closeRef.current=onClose;const busyRef=useRef(busy);busyRef.current=busy;
  useEffect(()=>{prev.current=document.activeElement;const old=document.body.style.overflow;document.body.style.overflow='hidden';const dialog=ref.current;dialog?.focus();function keys(e){if(e.key==='Escape'&&!busyRef.current){e.preventDefault();closeRef.current();}if(e.key==='Tab'){const nodes=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex="0"]')].filter(x=>x.getClientRects().length);if(!nodes.length){e.preventDefault();return;}const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}document.addEventListener('keydown',keys);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',keys);prev.current?.focus?.();};},[]);
  return <div className="fz-overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}><section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={`fz-modal ${wide?'wide':''}`}><div className="fz-modal-head"><div><h2 id={id}>{title}</h2>{description&&<p>{description}</p>}</div><button type="button" className="fz-icon-button" onClick={onClose} disabled={busy} aria-label="Fechar">×</button></div>{children}</section></div>;
}
export function FormFooter({busy,onClose,label='Salvar'}){return <div className="fz-form-footer"><Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button><Button type="submit" disabled={busy}>{busy?'Processando…':label}</Button></div>;}
export function useSubmit(action,onSuccess){const [busy,setBusy]=useState(false),[error,setError]=useState(null);const lock=useRef(false);async function submit(e){e?.preventDefault?.();if(lock.current)return;lock.current=true;setBusy(true);setError(null);try{const result=await action();await onSuccess?.(result);}catch(e){setError(e?.message||'Não foi possível salvar.');}finally{lock.current=false;setBusy(false);}}return {busy,error,submit,setError};}
export function useForm(initial){const [form,setForm]=useState(initial);return [form,(key,value)=>setForm(old=>({...old,[key]:value})),setForm];}
export function PendingOperation({name,onSuccess}) {
  const {user}=useAuth();
  const [revision,setRevision]=useState(0),[message,setMessage]=useState(null),[busy,setBusy]=useState(false);
  useEffect(()=>{const change=()=>setRevision(v=>v+1);window.addEventListener('forzara:operation',change);return()=>window.removeEventListener('forzara:operation',change);},[]);
  let pending=null,readError=null;
  try { pending=getPending(user?.id,name); } catch(e) { readError=e.message; }
  async function perform(retry) {
    setBusy(true);setMessage(null);
    try {
      const r=retry?await retryOperation(user.id,name):await resolveOperation(user.id,name);
      if(retry||r.found){setMessage('Operação confirmada pelo servidor.');onSuccess?.(retry?r:r.data);}
      else setMessage(r.empty?'Nenhuma operação pendente.':'A operação não foi localizada. Para reenviá-la, use Repetir envio: o identificador será preservado.');
    } catch(e){setMessage(e.message);} finally{setBusy(false);setRevision(v=>v+1);}
  }
  if(readError)return <Notice kind="error">{readError}</Notice>;
  if(!pending&&!message)return null;
  return <div className="fz-notice warn" data-revision={revision}><strong>{pending?'Operação sem confirmação':'Verificação de operação'}</strong><p>{message||'Há um envio anterior que ainda não foi confirmado. Consulte o servidor ou repita o mesmo envio.'}</p>{pending&&<div className="fz-actions"><Button variant="secondary" disabled={busy} onClick={()=>perform(false)}>Consultar</Button><Button disabled={busy} onClick={()=>perform(true)}>Repetir envio</Button></div>}</div>;
}
export function ExportButton({columns,fetchRows,filename='forzara.csv'}){const [busy,setBusy]=useState(false),[error,setError]=useState(null);async function download(){setBusy(true);setError(null);try{const data=await fetchRows();const blob=new Blob([csvText(columns,data)],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){setError(e.message);}finally{setBusy(false);}}return <><Button variant="secondary" onClick={download} disabled={busy}>{busy?'Exportando…':'Exportar CSV'}</Button>{error&&<span role="alert" className="fz-inline-error">{error}</span>}</>;}
export function FilterDate({start,end,onStart,onEnd}){return <><Field label="De"><Input type="date" value={start} onChange={e=>onStart(e.target.value)} max={end||undefined}/></Field><Field label="Até"><Input type="date" value={end} onChange={e=>onEnd(e.target.value)} min={start||undefined}/></Field></>;}

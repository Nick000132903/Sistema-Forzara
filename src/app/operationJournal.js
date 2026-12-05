import { stable } from './domain.js';

// Pending identifiers survive page reloads in the same browser tab. A failed
// response must never turn into a new UUID for a potentially committed write.
export function createOperationJournal({ storage, invoke, makeUuid, notify = () => {} }) {
  const keyFor = (user, name) => `forzara.operation.${user}.${name}`;
  const get = (user, name) => {
    const raw = storage.getItem(keyFor(user, name));
    if (!raw) return null;
    try {
      const saved = JSON.parse(raw);
      if (!saved.uuid || typeof saved.fingerprint !== 'string' || !saved.payload) throw new Error();
      return saved;
    } catch {
      throw new Error('O registro local da operação está inválido. Não envie a operação novamente sem conferir o histórico.');
    }
  };
  const save = (user, name, pending) => {
    const key = keyFor(user, name);
    if (pending) storage.setItem(key, JSON.stringify(pending));
    else storage.removeItem(key);
    notify();
  };
  const active = new Map();
  async function run(user, name, payload) {
    if (!user) throw new Error('Sessão inválida.');
    const key = keyFor(user, name);
    const fingerprint = JSON.stringify(stable(payload));
    const existing = get(user, name);
    if (existing && existing.fingerprint !== fingerprint) throw new Error('Existe uma operação sem confirmação. Consulte ou repita a operação anterior antes de enviar novos dados.');
    if (active.has(key)) throw new Error('A operação está sendo processada.');
    const pending = existing || { uuid: makeUuid(), fingerprint, payload };
    if (!existing) save(user, name, pending);
    active.set(key, pending.uuid);
    try {
      const result = await invoke(name, { ...pending.payload, p_id_operacao: pending.uuid });
      if (result == null) throw new Error('O servidor não retornou a confirmação da operação.');
      save(user, name, null);
      return result;
    } catch (error) {
      // Clear only an initial request that received a definitive validation or
      // authorization error. If a previous result was uncertain, keep the UUID.
      const definitive = /^(22|23|42)/.test(String(error.code ?? '')) && !String(error.message).includes('UUID reutilizado');
      if (!existing && definitive) save(user, name, null);
      throw error;
    } finally { active.delete(key); }
  }
  async function resolve(user, name) {
    const pending = get(user, name);
    if (!pending) return { found: false, empty: true };
    if (active.has(keyFor(user, name))) throw new Error('A operação está sendo processada.');
    const consult = name === 'registrar_movimentacao_v2' ? 'consultar_operacao_estoque' : 'consultar_operacao_venda';
    const data = await invoke(consult, { p_id_operacao: pending.uuid });
    if (data != null) save(user, name, null);
    return { found: data != null, data, pending };
  }
  async function retry(user, name) {
    const pending = get(user, name);
    if (!pending) throw new Error('Não há operação pendente.');
    return run(user, name, pending.payload);
  }
  return { get, run, resolve, retry, keyFor };
}

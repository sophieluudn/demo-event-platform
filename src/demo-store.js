import { useCallback, useMemo, useSyncExternalStore } from 'react';

const memory = new Map();
const listeners = new Set();
let version = 0;
const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
const announce = () => { version++; listeners.forEach(listener => listener()); };
if (typeof window !== 'undefined') window.addEventListener('storage', announce);

export function readDemo(key, fallback) {
  try { const raw = localStorage.getItem(`demo:${key}`); return raw === null ? memory.get(key) ?? fallback : JSON.parse(raw); }
  catch { return memory.get(key) ?? fallback; }
}

export function writeDemo(key, value) {
  memory.set(key, value);
  try { localStorage.setItem(`demo:${key}`, JSON.stringify(value)); } catch { /* Session state remains available when storage is disabled. */ }
  announce();
}

export function useDemoRevision() { return useSyncExternalStore(subscribe, () => version, () => 0); }

export function useDemoState(key, fallback) {
  const revision = useDemoRevision();
  const value = useMemo(() => readDemo(key, fallback), [key, revision]);
  const setValue = useCallback(next => writeDemo(key, typeof next === 'function' ? next(readDemo(key, fallback)) : next), [key]);
  return [value, setValue];
}

export function initialPeople(id) {
  return [690,689].includes(Number(id)) ? [
    {name:'示範報名者 A',email:'demo-a@example.com',code:`DEMO${id}-001`,status:'未報到'},
    {name:'示範報名者 B',email:'demo-b@example.com',code:`DEMO${id}-002`,status:'未報到'},
  ] : [];
}

export const getPeople = id => readDemo(`people:${id}`,initialPeople(id));

export const initialSales = [{id:'DEMO-ORDER-001',activityId:690,product:'Demo 活動票券',name:'示範報名者 A',amount:1000,method:'信用卡',status:'付款完成',date:'2026-12-02'}, {id:'DEMO-ORDER-002',activityId:690,product:'Demo 活動票券',name:'示範報名者 B',amount:1000,method:'ATM 轉帳',status:'待付款',date:'2026-12-03'}];
export const getSales = () => readDemo('sales-data',initialSales);

export function checkIn(id, code) {
  const people=getPeople(id);
  const normalized=code.trim().replace(/^DEMO001$/,'DEMO690-001').replace(/^DEMO002$/,'DEMO690-002');
  const person=people.find(p=>p.code===normalized);
  if(!person) return {ok:false,name:'—',code:normalized,message:'查無此活動的報名序號'};
  const duplicate=person.status==='已報到';
  if(!duplicate) writeDemo(`people:${id}`,people.map(p=>p.code===normalized?{...p,status:'已報到'}:p));
  return {ok:!duplicate,name:person.name,code:normalized,message:duplicate?'重複報到':'報到成功'};
}

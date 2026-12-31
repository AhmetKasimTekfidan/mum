const K = 'mum-doruk-1';
const bos = { done: [], z: 0, sound: true, bitti: false };
export const save = (() => { try { return { ...bos, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { return { ...bos }; } })();
export function persist() { try { localStorage.setItem(K, JSON.stringify(save)); } catch { /* gizli sekme */ } }
export function wipe() { Object.assign(save, structuredClone(bos)); persist(); }

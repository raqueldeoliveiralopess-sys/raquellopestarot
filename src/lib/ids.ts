export function newId(): string {
  return crypto.randomUUID();
}

/** Hash determinístico (FNV-1a) usado para desempates estáveis no motor de missões. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

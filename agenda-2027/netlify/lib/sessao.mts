// Senha e sessão. A senha vem da variável de ambiente AGENDA_SENHA, definida no painel da Netlify.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

declare const Netlify: { env: { get(nome: string): string | undefined } };

const BISCOITO = "agenda_sessao";
const UM_ANO = 60 * 60 * 24 * 365;

export function senhaDefinida(): string {
  return (Netlify.env.get("AGENDA_SENHA") ?? "").trim();
}

function assinar(senha: string, validade: number): string {
  return createHmac("sha256", senha).update(`agenda-2027|${validade}`).digest("base64url");
}

function iguais(a: string, b: string): boolean {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function senhaConfere(tentativa: string): boolean {
  const senha = senhaDefinida();
  return senha.length > 0 && iguais(tentativa.trim(), senha);
}

export function biscoitoDeEntrada(): string {
  const validade = Math.floor(Date.now() / 1000) + UM_ANO;
  const valor = `${validade}.${assinar(senhaDefinida(), validade)}`;
  return `${BISCOITO}=${valor}; Path=/; Max-Age=${UM_ANO}; HttpOnly; Secure; SameSite=Lax`;
}

export function biscoitoDeSaida(): string {
  return `${BISCOITO}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

export function temSessao(req: Request): boolean {
  const senha = senhaDefinida();
  // Sem a variável AGENDA_SENHA, a agenda fica aberta: quem tem o endereço entra.
  if (!senha) return true;
  const bruto = req.headers.get("cookie") ?? "";
  const achado = bruto.split(";").map((p) => p.trim()).find((p) => p.startsWith(`${BISCOITO}=`));
  if (!achado) return false;
  const [validade, assinatura] = achado.slice(BISCOITO.length + 1).split(".");
  const n = Number(validade);
  if (!Number.isFinite(n) || !assinatura || n < Date.now() / 1000) return false;
  return iguais(assinatura, assinar(senha, n));
}

/** Pedidos que mudam alguma coisa só valem se vierem do próprio site. */
export function mesmaOrigem(req: Request): boolean {
  const origem = req.headers.get("origin");
  if (!origem) return true;
  try {
    return new URL(origem).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

export function json(corpo: unknown, status = 200, extras: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
      ...extras,
    },
  });
}

export const semSessao = () => json({ erro: "sem-sessao" }, 401);

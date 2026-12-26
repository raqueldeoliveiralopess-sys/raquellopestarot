// Recebe os avisos (webhooks) da Kiwify e atualiza o Supabase.
//   Grimório Arcano: tabela assinantes (quem assina o Grimório entra no app do Grimório).
//   Coven Physis (antes Coven Strix): tabela coven_assinantes, e o cadastro do COB com o mesmo e-mail é liberado ou pausado na hora
//                (função coven_aplicar_assinatura, seção 14 do supabase/cob.sql).
//   Planner Cyber Bruxa: não tem login nem tabela. A compra aprovada dispara um e-mail com o link do planner (PLANNER_URL)
//                e os três bônus em PDF anexados, uma vez por compradora. A compra do order bump (Ritual da Lua Nova + 12 Fichas)
//                dispara um segundo e-mail, com o PDF dele. Os PDFs ficam fora do repositório, num endereço reservado
//                (PLANNER_PDFS_BASE). A área de membros da Kiwify continua entregando tudo, como segunda via.
//
// Variáveis de ambiente (Netlify → Site configuration → Environment variables):
//   SUPABASE_URL               endereço do projeto Supabase
//   SUPABASE_SERVICE_ROLE_KEY  chave de serviço (secreta; só aqui, nunca no app)
//   KIWIFY_TOKEN               token mostrado pela Kiwify ao criar o webhook
//   KIWIFY_PRODUCT_ID          (opcional) id do produto Grimório; avisos de outros produtos são ignorados
//   KIWIFY_TOKEN_COVEN         (opcional) token do webhook do Coven, se ele for um webhook separado na Kiwify
//   KIWIFY_COVEN_PRODUCT_ID    (opcional) id do produto do Coven (Coven Physis, antes Coven Strix). Sem ele, o aviso é reconhecido pelo checkout ou pelo nome do produto
//   KIWIFY_COVEN_CHECKOUT      (opcional) outros códigos de checkout do Coven, separados por vírgula. Já valem sem configurar: gBIjxOd (mensal),
//                              hGoGdyA (anual) e fRJbtVL (assinatura "Grimório Arcano" de R$ 19,90, que libera os três apps)
//   COB_URL                    (opcional) endereço do app do COB; padrão APP_URL + /cob/
//   PLANNER_URL                endereço reservado do Planner Cyber Bruxa. Fica só aqui, nas variáveis da Netlify: nunca no repositório,
//                              na página de vendas, em anúncio ou na bio. Sem ele, a compra do planner é registrada e nenhum e-mail sai
//   PLANNER_PDFS_BASE          pasta reservada onde ficam os PDFs do planner (bônus e order bump), terminada em /. Também só aqui.
//                              Sem ela, o e-mail do planner sai sem anexos e a compra do bump fica só registrada
//   KIWIFY_TOKEN_PLANNER       (opcional) token do webhook do planner, se ele for um webhook separado na Kiwify
//   KIWIFY_PLANNER_PRODUCT_ID  (opcional) id do produto do planner. Sem ele, o aviso é reconhecido pelo nome do produto ou pelo checkout
//   KIWIFY_PLANNER_CHECKOUT    (opcional) códigos dos checkouts do planner, separados por vírgula; padrão VGVC1f2
//   KIWIFY_PLANNER_BUMP_CHECKOUT (opcional) códigos dos checkouts do order bump do planner; padrão cJZT146
//   BREVO_API_KEY              (opcional) chave de API do Brevo; com ela, a assinante nova recebe o e-mail de boas-vindas
//   APP_URL                    (opcional) endereço do app; padrão https://covenstrixcob.netlify.app
//   EMAIL_REMETENTE            (opcional) padrão nao-responda@raquellopestarot.com.br
//   EMAIL_RESPOSTA             (opcional) e-mail que recebe as respostas das alunas
//
// A Kiwify assina cada aviso com HMAC-SHA1 do corpo, usando o token, e envia no parâmetro ?signature=.
import crypto from 'node:crypto';

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function hmac(token, text) { return crypto.createHmac('sha1', token).update(text, 'utf8').digest('hex'); }
function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8'), y = Buffer.from(String(b || ''), 'utf8');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export function verifySignature(raw, signature, token) {
  if (!token || !signature) return false;
  if (safeEqual(hmac(token, raw), signature)) return true;
  // algumas integrações calculam sobre o JSON recompactado
  try { return safeEqual(hmac(token, JSON.stringify(JSON.parse(raw))), signature); } catch { return false; }
}

const pick = (o, ...paths) => { for (const p of paths) { const v = p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); if (v != null && v !== '') return v; } return null; };

// Traduz o aviso da Kiwify para o status da assinatura no app.
export function classify(body) {
  const ev = String(pick(body, 'webhook_event_type', 'trigger', 'event', 'type') || '').toLowerCase();
  const order = String(pick(body, 'order_status', 'status') || '').toLowerCase();
  const sub = String(pick(body, 'Subscription.status', 'subscription.status') || '').toLowerCase();
  const email = pick(body, 'Customer.email', 'customer.email', 'Customer.Email', 'email');
  const nome = pick(body, 'Customer.full_name', 'customer.full_name', 'Customer.first_name', 'customer.name');
  const pedido = pick(body, 'order_id', 'order_ref', 'id');
  const produto = pick(body, 'Product.product_id', 'product.id', 'Product.id', 'product_id');
  const produtoNome = pick(body, 'Product.product_name', 'product.name', 'Product.name', 'product_name');
  const checkout = pick(body, 'checkout_link', 'Checkout.link', 'checkout.link');
  let status = null;
  if (/refund|reembols/.test(ev) || order === 'refunded') status = 'reembolsada';
  else if (/chargeback/.test(ev) || order === 'chargedback') status = 'chargeback';
  else if (/cancel/.test(ev) || sub === 'canceled' || sub === 'cancelled') status = 'cancelada';
  else if (/late|atras/.test(ev) || sub === 'late' || sub === 'past_due') status = 'atrasada';
  else if (/approved|aprovad|renew|renovad/.test(ev) || order === 'paid' || order === 'approved' || sub === 'active') status = 'ativa';
  return { evento: ev || order || sub || 'desconhecido', status, email: email ? String(email).trim().toLowerCase() : null, nome, pedido: pedido ? String(pedido) : null, produto: produto ? String(produto) : null,
    produtoNome: produtoNome ? String(produtoNome) : null, checkout: checkout ? String(checkout) : null };
}

// O aviso é de uma assinatura do Coven (Coven Physis, antes Coven Strix)? Vale primeiro o código do checkout; depois o id do
// produto, quando está configurado e veio no aviso; por fim, o nome do produto.
// Checkouts do Coven: gBIjxOd (mensal), hGoGdyA (anual) e fRJbtVL (assinatura "Grimório Arcano" de R$ 19,90, vendida desde
// 27/12/2026 com o Lenormand e o Coven Physis de bônus: libera os três apps, igual à mensalidade do Coven).
const CHECKOUTS_COVEN = ['gbijxod', 'hgogdya', 'frjbtvl'];
const lista = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
export function ehCoven(c, env = process.env) {
  const cks = CHECKOUTS_COVEN.concat(lista(env.KIWIFY_COVEN_CHECKOUT).map(x => x.toLowerCase()));
  const ck = c.checkout ? String(c.checkout).toLowerCase().replace(/[?#].*$/, '').replace(/^.*\//, '') : '';
  if (ck && cks.includes(ck)) return true;
  const ids = lista(env.KIWIFY_COVEN_PRODUCT_ID);   // aceita mais de um id, separados por vírgula
  if (ids.length && c.produto) return ids.includes(c.produto);
  return /coven\s*(strix|physis)/i.test(c.produtoNome || '');   // o produto pode estar na Kiwify com o nome antigo ou com o novo
}

// Renovação ou cancelamento que chegou sem o código do checkout: se este e-mail já tem assinatura do Coven gravada com este mesmo
// produto, o aviso é dela. Serve para a assinatura "Grimório Arcano" de R$ 19,90, que divide o produto com o Grimório antigo.
async function assinaturaCovenDoProduto(c) {
  if (!c.email || !c.produto) return false;
  try {
    const res = await sb('/rest/v1/coven_assinantes?select=email&email=eq.' + encodeURIComponent(c.email) + '&produto=eq.' + encodeURIComponent(c.produto) + '&limit=1', { method: 'GET' });
    const d = await res.json();
    return Array.isArray(d) && d.length > 0;
  } catch { return false; }
}

// O aviso é do Planner Cyber Bruxa ('planner'), do order bump dele ('bump') ou de outro produto (null)?
// O bump é conferido antes: ele é comprado dentro do checkout do planner e pode chegar com o código desse checkout.
export function ehPlanner(c, env = process.env) {
  const nome = c.produtoNome || '';
  if (/ritual\s+da\s+lua\s+nova/i.test(nome)) return 'bump';
  const id = env.KIWIFY_PLANNER_PRODUCT_ID;
  if (id && c.produto) return c.produto === id ? 'planner' : null;
  // o planner mudou de nome em 21/12/2026 (era "Bruxa Natural"); os dois nomes valem, para nenhuma compra ficar sem entrega
  if (/planner\s+(cyber\s+bruxa|bruxa\s+natural)/i.test(nome)) return 'planner';
  const lista = (v, padrao) => String(v || padrao).toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
  const ck = c.checkout ? String(c.checkout).toLowerCase().replace(/[?#].*$/, '').replace(/^.*\//, '') : '';
  if (ck && lista(env.KIWIFY_PLANNER_BUMP_CHECKOUT, 'cJZT146').includes(ck)) return 'bump';
  if (ck && lista(env.KIWIFY_PLANNER_CHECKOUT, 'VGVC1f2').includes(ck)) return 'planner';
  return null;
}

async function sb(path, init) {
  const url = process.env.SUPABASE_URL.replace(/\/$/, '') + path;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  // chaves novas (sb_secret_...) vão só no apikey; as antigas (service_role, JWT) também no Authorization
  const auth = key.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + key };
  const res = await fetch(url, { ...init, headers: { apikey: key, ...auth, 'content-type': 'application/json', ...(init && init.headers) } });
  if (!res.ok) throw new Error('Supabase ' + res.status + ': ' + (await res.text()).slice(0, 200));
  return res;
}
async function logEvento(c, resultado, body) {
  try { await sb('/rest/v1/kiwify_eventos', { method: 'POST', body: JSON.stringify({ evento: c.evento, email: c.email, resultado, corpo: body }), headers: { Prefer: 'return=minimal' } }); } catch (e) { console.error('log falhou', e.message); }
}

const ATIVOS = ['ativa', 'atrasada'];
const escHtml = t => String(t == null ? '' : t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

async function statusAnterior(email) {
  try {
    const res = await sb('/rest/v1/assinantes?select=status&email=eq.' + encodeURIComponent(email), { method: 'GET' });
    const rows = await res.json();
    return rows && rows[0] ? rows[0].status : null;
  } catch (e) { console.error('não deu para ler o status anterior', e.message); return null; }
}

export function emailBoasVindas(nome, email, appUrl) {
  const primeiro = String(nome || '').trim().split(/\s+/)[0];
  const ola = primeiro ? 'Oi, ' + escHtml(primeiro) + '!' : 'Oi!';
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:0;background:#F4ECE1;font-family:Arial,Helvetica,sans-serif;color:#402327">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4ECE1"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#FFFDF9;border:1px solid #E2D3C2;border-radius:16px">
<tr><td style="background:#402327;border-radius:16px 16px 0 0;padding:22px 24px;text-align:center">
<div style="font-family:Georgia,serif;font-size:13px;letter-spacing:3px;color:#F4B1C8;text-transform:uppercase">Grimório Arcano</div>
<div style="font-family:Georgia,serif;font-size:26px;color:#ECDF90;margin-top:6px">Seu grimório está liberado</div></td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.55">
<p style="margin:0 0 14px">${ola}</p>
<p style="margin:0 0 14px">Sua assinatura foi confirmada e o app já está aberto pra você. Aqui é estudo de verdade: a linguagem simbólica das cartas, sem decoreba.</p>
<p style="margin:0 0 8px"><b>Pra entrar:</b></p>
<ol style="margin:0 0 18px;padding-left:20px">
<li style="margin-bottom:6px">Toque no botão abaixo.</li>
<li style="margin-bottom:6px">Digite este e-mail: <b>${escHtml(email)}</b></li>
<li style="margin-bottom:6px">Você recebe um código de 6 números. Digite no app e pronto, sem senha.</li></ol>
<p style="text-align:center;margin:0 0 22px"><a href="${escHtml(appUrl)}" style="display:inline-block;background:#593122;color:#F4ECE1;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:12px">Abrir o Grimório Arcano</a></p>
<p style="margin:0 0 8px"><b>Deixe na tela inicial do celular</b>, pra abrir como app:</p>
<ul style="margin:0 0 18px;padding-left:20px">
<li style="margin-bottom:6px"><b>Android:</b> abra o link no Chrome, toque nos três pontinhos e em "Adicionar à tela inicial".</li>
<li style="margin-bottom:6px"><b>iPhone:</b> abra o link no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".</li></ul>
<p style="margin:0 0 14px">O app se atualiza sozinho, e seu progresso fica salvo na sua conta, em qualquer aparelho.</p>
<p style="margin:0">Bons estudos, meu anjo.<br>Raquel Lopes</p></td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #E2D3C2;font-size:12px;color:#7A5A4E;text-align:center">Se o botão não abrir, copie este endereço: ${escHtml(appUrl)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${primeiro ? 'Oi, ' + primeiro + '!' : 'Oi!'}\n\nSua assinatura do Grimório Arcano foi confirmada.\n\nPra entrar:\n1. Abra ${appUrl}\n2. Digite este e-mail: ${email}\n3. Digite o código de 6 números que chegar no seu e-mail.\n\nDeixe na tela inicial: no Android, Chrome > três pontinhos > Adicionar à tela inicial. No iPhone, Safari > Compartilhar > Adicionar à Tela de Início.\n\nBons estudos, meu anjo.\nRaquel Lopes`;
  return { subject: 'Seu Grimório Arcano está liberado', html, text };
}

async function enviarBoasVindas(c) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return 'sem BREVO_API_KEY';
  const appUrl = process.env.APP_URL || 'https://covenstrixcob.netlify.app';
  const m = emailBoasVindas(c.nome, c.email, appUrl);
  const payload = {
    sender: { name: 'Grimório Arcano', email: process.env.EMAIL_REMETENTE || 'nao-responda@raquellopestarot.com.br' },
    to: [{ email: c.email, name: c.nome || undefined }],
    subject: m.subject, htmlContent: m.html, textContent: m.text, tags: ['boas-vindas']
  };
  if (process.env.EMAIL_RESPOSTA) payload.replyTo = { email: process.env.EMAIL_RESPOSTA, name: 'Raquel Lopes' };
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return 'falhou (' + res.status + ': ' + (await res.text()).slice(0, 120) + ')';
    return 'enviado';
  } catch (e) { return 'falhou (' + e.message + ')'; }
}

export function emailBoasVindasCoven(nome, email, cobUrl, temCadastro) {
  const primeiro = String(nome || '').trim().split(/\s+/)[0];
  const ola = primeiro ? 'Olá, ' + primeiro + '.' : 'Olá.';
  const passos = temCadastro
    ? ['Abra o aplicativo pelo botão abaixo.', 'Entre com este e-mail: ' + email, 'O seu cadastro já existia, e o acesso foi liberado nele.']
    : ['Abra o aplicativo pelo botão abaixo.', 'Toque em "Criar conta" e use este e-mail: ' + email + '. É por ele que a sua assinatura é reconhecida.', 'Preencha o cadastro e leia os Preceitos Oficiais. O acesso abre na hora.'];
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:0;background:#F4ECE1;font-family:Arial,Helvetica,sans-serif;color:#402327">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4ECE1"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#FFFDF9;border:1px solid #E2D3C2;border-radius:16px">
<tr><td style="background:#2A1619;border-radius:16px 16px 0 0;padding:22px 24px;text-align:center">
<div style="font-family:Georgia,serif;font-size:13px;letter-spacing:3px;color:#F4B1C8;text-transform:uppercase">Coven Physis</div>
<div style="font-family:Georgia,serif;font-size:26px;color:#ECDF90;margin-top:6px">A sua assinatura foi confirmada</div></td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.55">
<p style="margin:0 0 14px">${escHtml(ola)}</p>
<p style="margin:0 0 14px">Seja bem-vinda(o) ao Coven Physis. O aplicativo do Coven reúne as trilhas de estudo, o Clube do Livro, a Biblioteca, a Lua e a Roda do Ano.</p>
<p style="margin:0 0 8px"><b>Para entrar:</b></p>
<ol style="margin:0 0 18px;padding-left:20px">${passos.map(p => `<li style="margin-bottom:6px">${escHtml(p)}</li>`).join('')}</ol>
<p style="text-align:center;margin:0 0 22px"><a href="${escHtml(cobUrl)}" style="display:inline-block;background:#431E3D;color:#FFFDF9;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:12px">Abrir o aplicativo do Coven</a></p>
<p style="margin:0 0 14px">A entrada é por um link ou código enviado a este e-mail, sem senha.</p>
<p style="margin:0 0 14px">Se você usar outro e-mail no cadastro, o acesso fica aguardando. Nesse caso, avise a administração do Coven, que ajusta.</p>
<p style="margin:0">Katà phýsin: segundo a natureza.<br>Raquel Lopes · Coven Physis</p></td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #E2D3C2;font-size:12px;color:#7A5A4E;text-align:center">Se o botão não abrir, copie este endereço: ${escHtml(cobUrl)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${ola}\n\nA sua assinatura do Coven Physis foi confirmada.\n\nPara entrar:\n${passos.map((p, i) => (i + 1) + '. ' + p).join('\n')}\n\nAplicativo: ${cobUrl}\n\nA entrada é por um link ou código enviado a este e-mail, sem senha. Se você usar outro e-mail no cadastro, o acesso fica aguardando: avise a administração do Coven, que ajusta.\n\nFlamma et Furor.\nSacerdotisa Strix`;
  return { subject: 'Coven Physis: a sua assinatura foi confirmada', html, text };
}

async function enviarBoasVindasCoven(c, temCadastro) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return 'sem BREVO_API_KEY';
  const cobUrl = process.env.COB_URL || (process.env.APP_URL || 'https://covenstrixcob.netlify.app').replace(/\/$/, '') + '/cob/';
  const m = emailBoasVindasCoven(c.nome, c.email, cobUrl, temCadastro);
  const payload = {
    sender: { name: 'Coven Physis', email: process.env.EMAIL_REMETENTE || 'nao-responda@raquellopestarot.com.br' },
    to: [{ email: c.email, name: c.nome || undefined }],
    subject: m.subject, htmlContent: m.html, textContent: m.text, tags: ['boas-vindas-coven']
  };
  if (process.env.EMAIL_RESPOSTA) payload.replyTo = { email: process.env.EMAIL_RESPOSTA, name: 'Coven Physis' };
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return 'falhou (' + res.status + ': ' + (await res.text()).slice(0, 120) + ')';
    return 'enviado';
  } catch (e) { return 'falhou (' + e.message + ')'; }
}

// Arquivos dentro de PLANNER_PDFS_BASE e o nome com que cada um chega no e-mail.
const PDFS_BONUS = [
  ['calendario-dos-sabbaths-2027.pdf', 'Calendario dos Sabas 2027.pdf'],
  ['diario-da-lua-12-intencoes-2027.pdf', 'Diario da Lua - 12 Intencoes de 2027.pdf'],
  ['fichas-de-cristais-e-elementos.pdf', 'Fichas de Cristais e Elementos.pdf']
];
const PDF_BUMP = [['ritual-da-lua-nova-12-fichas-de-ervas.pdf', 'Ritual da Lua Nova e 12 Fichas de Ervas da Cozinha.pdf']];

function basePdfs() {
  const b = String(process.env.PLANNER_PDFS_BASE || '').trim();
  return /^https:\/\//.test(b) ? b.replace(/\/*$/, '/') : null;
}

// Baixa os PDFs da pasta reservada e devolve os anexos para o Brevo. Devolve null se a pasta não está configurada ou se algum arquivo falhar.
async function baixarPdfs(lista) {
  const base = basePdfs();
  if (!base) return null;
  try {
    return await Promise.all(lista.map(async ([arquivo, nome]) => {
      const res = await fetch(base + arquivo, { signal: AbortSignal.timeout(4500) });
      if (!res.ok) throw new Error(arquivo + ': ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000 || buf.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Error(arquivo + ': não é um PDF');
      return { name: nome, content: buf.toString('base64') };
    }));
  } catch (e) { console.error('não deu para baixar os PDFs do planner:', e.message); return null; }
}

export function emailPlanner(nome, plannerUrl, comAnexos = false) {
  const primeiro = String(nome || '').trim().split(/\s+/)[0];
  const ola = primeiro ? 'Oi, ' + escHtml(primeiro) + '!' : 'Oi!';
  const u = escHtml(plannerUrl);
  const bonusHtml = comAnexos
    ? 'Os 3 bônus vão <b>anexados neste e-mail</b>, em PDF: Calendário dos Sabás 2027, Diário da Lua e Fichas de Cristais &amp; Elementos. Eles também ficam na área de membros da Kiwify, que te manda o acesso em outro e-mail.'
    : 'Os bônus em PDF ficam na área de membros da Kiwify. O acesso a ela chega em outro e-mail, enviado pela própria Kiwify.';
  const bonusTxt = comAnexos
    ? 'Os 3 bônus vão anexados neste e-mail, em PDF: Calendário dos Sabás 2027, Diário da Lua e Fichas de Cristais & Elementos. Eles também ficam na área de membros da Kiwify, que te manda o acesso em outro e-mail.'
    : 'Os bônus em PDF ficam na área de membros da Kiwify; o acesso a ela chega em outro e-mail, enviado pela própria Kiwify.';
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:0;background:#EEF1EA;font-family:Arial,Helvetica,sans-serif;color:#1C2A21">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#EEF1EA"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#FFFFFF;border:1px solid #CBD5C6;border-radius:16px">
<tr><td style="background:#16261C;border-radius:16px 16px 0 0;padding:22px 24px;text-align:center">
<div style="font-family:Georgia,serif;font-size:13px;letter-spacing:3px;color:#C9B26B;text-transform:uppercase">Planner Cyber Bruxa</div>
<div style="font-family:Georgia,serif;font-size:26px;color:#F3EFD9;margin-top:6px">Seu planner chegou</div></td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.55">
<p style="margin:0 0 14px">${ola}</p>
<p style="margin:0 0 14px">Sua compra foi confirmada e o planner já é seu. Ele abre no navegador do celular, sem login e sem senha.</p>
<p style="text-align:center;margin:0 0 22px"><a href="${u}" style="display:inline-block;background:#2F5D43;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:12px">Abrir meu planner</a></p>
<p style="margin:0 0 8px"><b>Deixe na tela inicial do celular</b>, pra abrir como app:</p>
<ul style="margin:0 0 18px;padding-left:20px">
<li style="margin-bottom:6px"><b>Android:</b> abra o link no Chrome, toque nos três pontinhos e em "Adicionar à tela inicial".</li>
<li style="margin-bottom:6px"><b>iPhone:</b> abra o link no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".</li></ul>
<p style="margin:0 0 8px"><b>Três coisas pra saber antes de começar:</b></p>
<ul style="margin:0 0 18px;padding-left:20px">
<li style="margin-bottom:6px">O que você escreve fica guardado no seu aparelho, não numa conta. De vez em quando, toque na engrenagem e em "Baixar cópia" pra ter um backup, e use essa cópia se trocar de celular.</li>
<li style="margin-bottom:6px">Depois da primeira vez aberto, ele funciona sem internet.</li>
<li style="margin-bottom:6px">${bonusHtml}</li></ul>
<p style="margin:0 0 14px">Este link é o seu acesso. Guarde este e-mail e, por favor, não repasse: é assim que o meu trabalho continua de pé.</p>
<p style="margin:0 0 14px">Comece pelo pequeno: as 3 prioridades de hoje e a intenção da próxima lua. O resto do ano você monta no seu ritmo.</p>
<p style="margin:0">Bom 2027, meu anjo.<br>Raquel Lopes</p></td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #CBD5C6;font-size:12px;color:#5B6B60;text-align:center">Se o botão não abrir, copie este endereço: ${u}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${primeiro ? 'Oi, ' + primeiro + '!' : 'Oi!'}\n\nSua compra do Planner Cyber Bruxa foi confirmada. Ele abre no navegador do celular, sem login e sem senha:\n${plannerUrl}\n\nDeixe na tela inicial: no Android, Chrome > três pontinhos > Adicionar à tela inicial. No iPhone, Safari > Compartilhar > Adicionar à Tela de Início.\n\nO que você escreve fica guardado no seu aparelho, não numa conta: de vez em quando, toque na engrenagem e em "Baixar cópia" pra ter um backup. Depois da primeira vez aberto, ele funciona sem internet.\n\n${bonusTxt}\n\nEste link é o seu acesso. Guarde este e-mail e, por favor, não repasse.\n\nBom 2027, meu anjo.\nRaquel Lopes`;
  return { subject: 'Seu Planner Cyber Bruxa chegou', html, text };
}

export function emailBump(nome, origem = 'planner') {
  const grim = origem === 'grimorio';   // bônus da assinatura Grimório Arcano (não é o order bump do planner)
  const primeiro = String(nome || '').trim().split(/\s+/)[0];
  const ola = primeiro ? 'Oi, ' + escHtml(primeiro) + '!' : 'Oi!';
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:0;background:#EEF1EA;font-family:Arial,Helvetica,sans-serif;color:#1C2A21">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#EEF1EA"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#FFFFFF;border:1px solid #CBD5C6;border-radius:16px">
<tr><td style="background:#16261C;border-radius:16px 16px 0 0;padding:22px 24px;text-align:center">
<div style="font-family:Georgia,serif;font-size:13px;letter-spacing:3px;color:#C9B26B;text-transform:uppercase">${grim ? 'Grimório Arcano · bônus' : 'Planner Cyber Bruxa'}</div>
<div style="font-family:Georgia,serif;font-size:24px;color:#F3EFD9;margin-top:6px">Seu Ritual da Lua Nova chegou</div></td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.55">
<p style="margin:0 0 14px">${ola}</p>
<p style="margin:0 0 14px">${grim ? 'Este é um dos bônus da sua assinatura do Grimório Arcano. ' : ''}O <b>Ritual da Lua Nova + 12 Fichas de Ervas da Cozinha</b> vai anexado neste e-mail, em PDF. Abra no celular ou imprima as páginas de registro.</p>
<p style="margin:0 0 8px"><b>Por onde começar:</b></p>
<ol style="margin:0 0 18px;padding-left:20px">
<li style="margin-bottom:6px">Leia "Antes de começar" e "O ritual em 15 minutos".</li>
<li style="margin-bottom:6px">Separe uma vela pequena, papel, um copo de água e um ramo de alecrim ou uma folha de louro.</li>
<li style="margin-bottom:6px">${grim ? 'Veja na página "As luas novas de 2027" qual é a próxima data e marque no Planner 2027, dentro do app do Coven Physis.' : 'Veja na página "As luas novas de 2027" qual é a próxima data e marque no planner, na tela Lua &amp; Ciclo.'}</li></ol>
<p style="margin:0 0 14px">${grim ? 'Guarde este e-mail: é por ele que o material chega. O acesso aos aplicativos vai em outro e-mail, com o assunto "Coven Physis: a sua assinatura foi confirmada".' : 'O material também fica na área de membros da Kiwify, que te manda o acesso em outro e-mail.'}</p>
<p style="margin:0 0 14px">Este PDF é de uso pessoal. Por favor, não repasse: é assim que o meu trabalho continua de pé.</p>
<p style="margin:0">Boa lua nova, meu anjo.<br>Raquel Lopes</p></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${primeiro ? 'Oi, ' + primeiro + '!' : 'Oi!'}\n\nO Ritual da Lua Nova + 12 Fichas de Ervas da Cozinha vai anexado neste e-mail, em PDF.\n\nPor onde começar:\n1. Leia "Antes de começar" e "O ritual em 15 minutos".\n2. Separe uma vela pequena, papel, um copo de água e um ramo de alecrim ou uma folha de louro.\n3. ${grim ? 'Veja na página "As luas novas de 2027" qual é a próxima data e marque no Planner 2027, dentro do app do Coven Physis.' : 'Veja na página "As luas novas de 2027" qual é a próxima data e marque no planner, na tela Lua & Ciclo.'}\n\n${grim ? 'Guarde este e-mail: é por ele que o material chega. O acesso aos aplicativos vai em outro e-mail, com o assunto "Coven Physis: a sua assinatura foi confirmada".' : 'O material também fica na área de membros da Kiwify, que te manda o acesso em outro e-mail.'}\n\nEste PDF é de uso pessoal. Por favor, não repasse.\n\nBoa lua nova, meu anjo.\nRaquel Lopes`;
  return { subject: grim ? 'Seu bônus chegou: Ritual da Lua Nova + 12 Fichas de Ervas' : 'Seu Ritual da Lua Nova + 12 Fichas de Ervas chegou', html, text };
}

async function enviarBrevo(c, m, tag, anexos) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return 'sem BREVO_API_KEY';
  const payload = {
    sender: { name: 'Raquel Lopes', email: process.env.EMAIL_REMETENTE || 'nao-responda@raquellopestarot.com.br' },
    to: [{ email: c.email, name: c.nome || undefined }],
    subject: m.subject, htmlContent: m.html, textContent: m.text, tags: [tag]
  };
  if (anexos && anexos.length) payload.attachment = anexos;
  if (process.env.EMAIL_RESPOSTA) payload.replyTo = { email: process.env.EMAIL_RESPOSTA, name: 'Raquel Lopes' };
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return 'falhou (' + res.status + ': ' + (await res.text()).slice(0, 120) + ')';
    return 'enviado';
  } catch (e) { return 'falhou (' + e.message + ')'; }
}

// Já existe um registro deste envio para este e-mail? (a Kiwify pode repetir o aviso)
async function jaEnviado(email, prefixo) {
  try {
    const res = await sb('/rest/v1/kiwify_eventos?select=id&limit=1&email=eq.' + encodeURIComponent(email) + '&resultado=like.' + encodeURIComponent(prefixo + '*'), { method: 'GET' });
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch (e) { console.error('não deu para conferir o envio anterior', e.message); return false; }
}

// A assinatura "Grimório Arcano" de R$ 19,90 (checkout fRJbtVL) leva de bônus o PDF do Ritual da Lua Nova + 12 Fichas de Ervas.
// Sai uma vez por compradora, em e-mail separado do de boas-vindas. Fora desse checkout, o PDF continua só para quem comprou o order bump.
const CHECKOUTS_GRIMORIO_BONUS = ['frjbtvl'];
export function ehGrimorioComBonus(c) {
  const ck = c.checkout ? String(c.checkout).toLowerCase().replace(/[?#].*$/, '').replace(/^.*\//, '') : '';
  return !!ck && CHECKOUTS_GRIMORIO_BONUS.includes(ck);
}
// Devolve null (não se aplica), 'enviado', 'já enviado', 'sem PLANNER_PDFS_BASE', 'sem BREVO_API_KEY' ou 'falhou (…)'.
async function enviarBonusGrimorio(c, body) {
  if (!ehGrimorioComBonus(c) || c.status !== 'ativa' || !c.email) return null;
  if (!basePdfs()) return 'sem PLANNER_PDFS_BASE';
  if (await jaEnviado(c.email, 'grimorio-bonus: material enviado')) return 'já enviado';
  const anexos = await baixarPdfs(PDF_BUMP);
  const r = anexos ? await enviarBrevo(c, emailBump(c.nome, 'grimorio'), 'grimorio-bonus', anexos) : 'falhou (não consegui baixar o PDF)';
  if (r === 'enviado') await logEvento(c, 'grimorio-bonus: material enviado', body);
  return r;
}

// Aviso do order bump do planner: manda o PDF do Ritual da Lua Nova para quem comprou. Só vale o aviso cujo produto É o bump,
// para o material pago nunca sair por engano para quem comprou só o planner.
async function tratarBump(c, body) {
  if (!c.email || c.status !== 'ativa') { await logEvento(c, 'planner-bump · ' + (c.status || 'evento sem efeito') + ' (nada a enviar)', body); return json(200, { ok: true, produto: 'planner-bump', status: c.status || null }); }
  if (!basePdfs()) { await logEvento(c, 'planner-bump · compra aprovada, e-mail NÃO enviado: falta PLANNER_PDFS_BASE (entrega pela área de membros)', body); return json(200, { ok: true, produto: 'planner-bump', material: 'sem PLANNER_PDFS_BASE' }); }
  if (await jaEnviado(c.email, 'planner-bump: material enviado')) { await logEvento(c, 'planner-bump · aviso repetido: material já tinha sido enviado', body); return json(200, { ok: true, produto: 'planner-bump', material: 'já enviado' }); }
  const anexos = await baixarPdfs(PDF_BUMP);
  const r = anexos ? await enviarBrevo(c, emailBump(c.nome), 'planner-bump', anexos) : 'falhou (não consegui baixar o PDF)';
  if (r === 'enviado') { await logEvento(c, 'planner-bump: material enviado', body); return json(200, { ok: true, produto: 'planner-bump', material: 'enviado' }); }
  await logEvento(c, 'planner-bump · compra aprovada, e-mail NÃO enviado: ' + r, body);
  return r === 'sem BREVO_API_KEY' ? json(200, { ok: true, produto: 'planner-bump', material: r }) : json(502, { erro: 'não consegui enviar o material do order bump' });
}

// Aviso do Planner Cyber Bruxa ou do order bump dele. Nunca mexe nas assinaturas do Grimório nem do Coven.
async function tratarPlanner(c, body, qual) {
  if (qual === 'bump') return tratarBump(c, body);
  if (!c.email || !c.status) { await logEvento(c, 'planner · ignorado: sem e-mail ou evento sem efeito', body); return json(200, { ok: true, produto: 'planner', ignorado: true }); }
  if (c.status !== 'ativa') {
    // o planner não tem login: reembolso e chargeback ficam só registrados
    await logEvento(c, 'planner · ' + c.status + ' (sem bloqueio: o planner não tem login)', body);
    return json(200, { ok: true, produto: 'planner', status: c.status });
  }
  const plannerUrl = String(process.env.PLANNER_URL || '').trim();
  if (!/^https:\/\//.test(plannerUrl)) { await logEvento(c, 'planner · compra aprovada, e-mail NÃO enviado: falta PLANNER_URL', body); return json(200, { ok: true, produto: 'planner', acesso: 'sem PLANNER_URL' }); }
  if (await jaEnviado(c.email, 'planner: acesso enviado')) { await logEvento(c, 'planner · aviso repetido: acesso já tinha sido enviado', body); return json(200, { ok: true, produto: 'planner', acesso: 'já enviado' }); }
  let anexos = await baixarPdfs(PDFS_BONUS);
  let r = await enviarBrevo(c, emailPlanner(c.nome, plannerUrl, !!anexos), 'planner-acesso', anexos);
  // se o Brevo recusar o e-mail com anexos (tamanho, nome de arquivo), o acesso vai mesmo assim, sem eles
  if (anexos && /^falhou \(4\d\d/.test(r)) { anexos = null; r = await enviarBrevo(c, emailPlanner(c.nome, plannerUrl, false), 'planner-acesso', null); }
  if (r === 'enviado') {
    await logEvento(c, 'planner: acesso enviado · ' + (anexos ? 'com os 3 bônus em anexo' : 'sem anexos (bônus pela área de membros)'), body);
    return json(200, { ok: true, produto: 'planner', acesso: 'enviado', bonus: anexos ? 'anexados' : 'área de membros' });
  }
  await logEvento(c, 'planner · compra aprovada, e-mail NÃO enviado: ' + r, body);
  // sem a chave do Brevo não adianta a Kiwify repetir; numa falha de envio, o erro faz a Kiwify tentar de novo mais tarde
  return r === 'sem BREVO_API_KEY' ? json(200, { ok: true, produto: 'planner', acesso: r }) : json(502, { erro: 'não consegui enviar o acesso do planner' });
}

// Aviso do produto do Coven: grava a assinatura e libera ou pausa o cadastro do COB com o mesmo e-mail.
async function tratarCoven(c, body) {
  if (!c.email || !c.status) { await logEvento(c, 'coven · ignorado: sem e-mail ou evento sem efeito', body); return json(200, { ok: true, produto: 'coven', ignorado: true }); }
  let r;
  try {
    const res = await sb('/rest/v1/rpc/coven_aplicar_assinatura', { method: 'POST', body: JSON.stringify({ p_email: c.email, p_status: c.status, p_nome: c.nome, p_pedido: c.pedido, p_produto: c.produto }) });
    r = await res.json();
  } catch (e) {
    // sem a seção 14 do SQL a função não existe: devolve erro para a Kiwify tentar de novo mais tarde
    await logEvento(c, 'coven · falhou: ' + e.message, body);
    return json(500, { erro: 'não consegui gravar a assinatura do Coven' });
  }
  // boas-vindas só quando a pessoa passa a ter acesso (primeira compra ou volta depois de cancelar), não a cada renovação
  let boasVindas = null;
  if (c.status === 'ativa' && !ATIVOS.includes(r.anterior)) boasVindas = await enviarBoasVindasCoven(c, !!r.tem_cadastro);
  const acesso = r.tem_cadastro ? (r.acesso_mudou ? (r.acesso ? 'acesso liberado' : 'acesso pausado') : 'acesso igual') : 'ainda sem cadastro';
  const bonus = await enviarBonusGrimorio(c, body);
  await logEvento(c, 'coven: ' + c.status + ' · ' + acesso + (boasVindas ? ' · boas-vindas: ' + boasVindas : '') + (bonus ? ' · bônus Ritual da Lua Nova: ' + bonus : ''), body);
  // o acesso já foi gravado; se só o e-mail do bônus falhou, pede para a Kiwify repetir o aviso (as boas-vindas não saem duas vezes)
  if (bonus && /^falhou/.test(bonus)) return json(502, { erro: 'acesso gravado, mas não consegui enviar o bônus em PDF' });
  return json(200, { ok: true, produto: 'coven', status: c.status, temCadastro: !!r.tem_cadastro, acessoMudou: !!r.acesso_mudou, boasVindas, bonus });
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { erro: 'use POST' });
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.KIWIFY_TOKEN) return json(500, { erro: 'variáveis de ambiente não configuradas' });
  const raw = await req.text();
  const signature = new URL(req.url).searchParams.get('signature') || req.headers.get('x-kiwify-signature');
  // o webhook do Coven e o do planner podem ser o mesmo do Grimório (mesmo token) ou separados (KIWIFY_TOKEN_COVEN, KIWIFY_TOKEN_PLANNER)
  const tokens = [process.env.KIWIFY_TOKEN, process.env.KIWIFY_TOKEN_COVEN, process.env.KIWIFY_TOKEN_PLANNER].filter(Boolean);
  if (!tokens.some(t => verifySignature(raw, signature, t))) return json(401, { erro: 'assinatura inválida' });
  let body; try { body = JSON.parse(raw); } catch { return json(400, { erro: 'JSON inválido' }); }

  const c = classify(body);
  if (ehCoven(c)) return tratarCoven(c, body);
  const planner = ehPlanner(c);
  if (planner) return tratarPlanner(c, body, planner);
  if (await assinaturaCovenDoProduto(c)) return tratarCoven(c, body);
  const prod = process.env.KIWIFY_PRODUCT_ID;
  if (prod && c.produto && c.produto !== prod) { await logEvento(c, 'ignorado: outro produto', body); return json(200, { ok: true, ignorado: 'outro produto' }); }
  if (!c.email || !c.status) { await logEvento(c, 'ignorado: sem e-mail ou evento sem efeito', body); return json(200, { ok: true, ignorado: true }); }

  const anterior = await statusAnterior(c.email);
  await sb('/rest/v1/assinantes?on_conflict=email', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ email: c.email, status: c.status, nome: c.nome, pedido_kiwify: c.pedido, produto: c.produto, atualizado_em: new Date().toISOString() })
  });
  // boas-vindas só quando a pessoa passa a ter acesso (primeira compra ou volta depois de cancelar), não a cada renovação
  let boasVindas = null;
  if (c.status === 'ativa' && !ATIVOS.includes(anterior)) boasVindas = await enviarBoasVindas(c);
  await logEvento(c, 'assinatura: ' + c.status + (boasVindas ? ' · boas-vindas: ' + boasVindas : ''), body);
  return json(200, { ok: true, status: c.status, boasVindas });
};

// Protege a arte do baralho Destiny.exe (lenormand/img/destiny/): a imagem só é entregue quando quem pede é o próprio app.
// Abrir o endereço da imagem direto no navegador, ou usá-la em outro site, recebe 403.
// Navegadores atuais dizem para que serve o pedido (Sec-Fetch-Dest) e de onde ele vem (Sec-Fetch-Site).
// Nos antigos, que não mandam esses cabeçalhos, vale o Referer; sem nenhum dos dois, a imagem é entregue.
export default async (request) => {
  const h = request.headers;
  const dest = h.get('sec-fetch-dest'), site = h.get('sec-fetch-site');
  let ok = true;
  if (dest || site) {
    ok = (!dest || dest === 'image' || dest === 'empty') && (!site || site === 'same-origin');
  } else {
    const ref = h.get('referer');
    if (ref) { try { ok = new URL(ref).host === new URL(request.url).host; } catch (e) { ok = false; } }
  }
  if (!ok) {
    return new Response('Imagem protegida. As cartas do Destiny.exe só abrem dentro do Grimório Lenormand.', {
      status: 403,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, noimageindex' },
    });
  }
};

export const config = { path: '/lenormand/img/destiny/*' };

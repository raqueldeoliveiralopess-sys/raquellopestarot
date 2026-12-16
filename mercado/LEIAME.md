# Página do Mercado Holístico

Publicada à mão no site `mercadoholistico` da Netlify: https://mercadoholistico.netlify.app

A página é um pacote exportado: um único `index.html` de 6,6 MB, com as fotos e as fontes embutidas. O conteúdo editável fica dentro dele, no bloco `<script type="__bundler/template">`, guardado como texto JSON (com `</` escrito como `</`).

- `modelo.html`: o conteúdo desse bloco na versão atual, estética Y2K rosa (desde 16/12/2026).
- `modelo-anterior.html`: o conteúdo anterior, em creme, roxo e laranja.
- `aplicar-tema.py`: o que foi usado para trocar o visual dentro do pacote. Ele parte do pacote antigo; serve de referência das trocas.

Para mudar a página: baixe o `index.html` do site, troque o conteúdo do bloco pelo `modelo.html` editado (com a mesma codificação) e publique de novo junto com o `favicon.ico`. Só o visual mudou em 16/12/2026: textos, preços de exemplo, o link do grupo, o Pixel da Meta e os avisos flutuantes são os mesmos. O pacote antigo continua no histórico de publicações da Netlify.

A imagem de compartilhamento (`og-image.png`) citada no cabeçalho não existe no site.

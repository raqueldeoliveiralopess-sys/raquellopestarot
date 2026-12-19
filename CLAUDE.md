# Meu editor de vídeo

## As 5 ferramentas
- Animações: HyperFrames (HTML para vídeo).
- Efeitos sonoros: só sons reais com licença livre (CC0 ou domínio público), buscados no Openverse. Nunca use som ou música sem licença para uso comercial.
- Corte: auto-editor e FFmpeg para tirar pausas longas e erros. Se eu repetir uma frase, fique com a última versão.
- Legenda: whisper.cpp com marcação de tempo por palavra; legenda palavra por palavra, em sincronia com a fala.
- Estilo: quando eu mandar vídeos de referência (arquivos ou links, baixados com yt-dlp), estude ritmo dos cortes, fontes, cores, posição da legenda e elementos na tela, e escreva um guia de estilo em estilo.md antes de editar.

## A regra mais importante
Se inspirar, sem copiar. Use as referências para entender o estilo, mas crie com a minha cara: minhas cores, meu jeito, nada copiado igual.

## Como trabalhar
- Os vídeos brutos ficam nesta pasta. Quando eu escrever "edita esse vídeo", corte as pausas e os erros, coloque legenda, animações e efeitos sonoros, e me mostre o resultado para revisar.
- Formato padrão: vertical 1080x1920, 30 fps, áudio em -14 LUFS.
- Acelere a minha fala entre 1,2x e 1,3x (padrão 1,25x), sem mudar o tom da voz. A legenda acompanha o tempo já acelerado.
- Quando eu pedir um ajuste do meu jeito (ex.: "aumenta o gancho"), refaça só o que eu pedi.
- Nunca apague meus arquivos originais.

## Minha identidade visual
- Cores, fontes e elementos da marca estão em `estilo.md`. Leia antes de qualquer edição e siga.

## Onde estão as ferramentas
- whisper.cpp: `ferramentas/whisper.cpp/build/bin/whisper-cli`, com o modelo `ferramentas/modelos/ggml-small.bin`. Use `-l pt` e tempo por palavra (`-ml 1 -sow` ou `-ojf`).
- HyperFrames: skills em `.claude/skills/`; a CLI roda com `node .claude/skills/hyperframes/scripts/plugin-cli.mjs <comando>`.
- Openverse: `https://api.openverse.org/v1/audio/?q=<termo>&license=cc0,pdm`.
- A pasta `ferramentas/` não vai para o git (o modelo é grande). Se ela não existir, rode `bash preparar.sh` para reinstalar tudo.

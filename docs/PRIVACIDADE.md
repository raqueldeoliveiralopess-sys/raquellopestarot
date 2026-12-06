# Privacidade e segurança

## Onde ficam os dados

- Só no aparelho, em IndexedDB (via Dexie), banco `ancora`. Não há servidor, conta, analytics, pixel,
  publicidade, IA nem API externa. O app não faz nenhuma requisição para fora da própria origem (há teste
  automatizado para isso).
- `localStorage` guarda apenas a data em que cada lembrete já foi mostrado.
- O service worker guarda em cache somente os arquivos do próprio app. Exportações nunca passam por ele.

## O que NÃO é protegido

- **O IndexedDB não é criptografado.** Quem desbloquear o aparelho abre o app. Não existe PIN no app, de
  propósito: um PIN visual não seria proteção criptográfica.
- **O navegador pode apagar os dados**: ao limpar dados de sites, ao remover o ícone da Tela de Início e,
  no Safari, depois de um período sem uso. O app pede armazenamento persistente quando a usuária solicita,
  mas o navegador pode negar.
- Exportações em JSON, CSV e relatório são **texto legível e sensível**; a interface avisa isso.

## Backup criptografado

- AES-GCM de 256 bits; chave derivada da senha com PBKDF2-SHA-256, 600.000 iterações.
- Salt (16 bytes) e IV (12 bytes) aleatórios a cada exportação; parâmetros versionados no arquivo.
- A senha (mínimo de 8 caracteres) não é guardada em lugar nenhum. Senha esquecida = backup irrecuperável.
- Na importação, parâmetros desconhecidos ou fracos são recusados; senha errada ou arquivo alterado falham
  sem gravar nada.
- A força real depende da senha escolhida. Não houve auditoria externa da implementação.

## Outras medidas

- CSP no build de produção: `default-src 'self'`, sem `unsafe-inline` nem `unsafe-eval`, `object-src 'none'`,
  `form-action 'none'`. Como é uma meta tag, não cobre `frame-ancestors`; se a hospedagem permitir, vale
  enviar esse cabeçalho pelo servidor.
- Textos digitados nunca são renderizados como HTML (regra de lint proíbe `dangerouslySetInnerHTML`).
- Tudo o que é importado passa por validação de schema (Zod) antes de qualquer gravação.
- O CSV neutraliza células que começam com `=`, `+`, `-` ou `@`.
- Nenhuma fonte, imagem ou script externo. Os links das referências abrem em outra aba, sem `referrer`.
- Fixtures e testes usam apenas dados sintéticos.
- O `.gitignore` bloqueia PDFs e arquivos de exportação/backup.

## Documento de contexto

O PDF privado de contexto foi lido apenas para entender os requisitos. Nada do histórico pessoal foi copiado
para código, dados iniciais, testes, logs ou documentação, e o arquivo não está no repositório.

## Apagar

- Cada registro pode ser excluído individualmente (com confirmação).
- "Apagar todos os dados" limpa todas as tabelas numa transação. Backups já baixados não são afetados.

## Futuro

Sem nuvem por padrão. Qualquer sincronização depende de autorização explícita e revisão de segurança.

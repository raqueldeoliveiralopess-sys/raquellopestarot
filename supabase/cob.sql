-- COB — Estante de livros (PDFs com capa)
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.
--
-- Quem pode enviar e remover livros: os e-mails da tabela public.admins (a mesma da Comunidade do Grimório).
-- Para cadastrar a administradora:
--   insert into public.admins (email) values ('email-da-raquel@exemplo.com') on conflict do nothing;

-- 1) Administradoras (já existe se a Comunidade foi instalada; aqui só garante)
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;

create or replace function public.e_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.e_admin() from public, anon;
grant execute on function public.e_admin() to authenticated;

-- membro = quem tem cadastro no COB (tabela cob_membros, seção 4). plpgsql para poder existir antes da tabela.
create or replace function public.e_membro() returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  -- membro com acesso liberado (coluna acesso, seção 10 do cob.sql; sem a coluna, vale o cadastro)
  return exists (select 1 from public.cob_membros m
                 where m.user_id = auth.uid() and coalesce((to_jsonb(m) ->> 'acesso')::boolean, true));
exception when undefined_table then return false;
end $$;
revoke all on function public.e_membro() from public, anon;
grant execute on function public.e_membro() to authenticated;

-- 2) Os livros: quem vê (membros cadastrados e admin) e quem mexe (só admin)
create table if not exists public.cob_livros (
  id         bigint generated always as identity primary key,
  titulo     text not null,
  autor      text,
  descricao  text,
  capa       text,                 -- caminho da imagem no bucket (pode ser nulo)
  arquivo    text not null,        -- caminho do PDF no bucket
  tamanho    bigint,               -- bytes do PDF
  criado_em  timestamptz not null default now()
);
alter table public.cob_livros enable row level security;
-- link de compra do livro físico (código de influencer, loja da editora); pode ficar vazio
alter table public.cob_livros add column if not exists link_compra text;
-- categoria do livro (tarot, ervas, hoodoo…); vazia = o app deduz pelo título
alter table public.cob_livros add column if not exists categoria text;

drop policy if exists "estante: todos leem"    on public.cob_livros;
drop policy if exists "estante: admin inclui"  on public.cob_livros;
drop policy if exists "estante: admin edita"   on public.cob_livros;
drop policy if exists "estante: admin remove"  on public.cob_livros;
drop policy if exists "estante: membros leem" on public.cob_livros;
create policy "estante: membros leem" on public.cob_livros for select to authenticated using (public.e_membro() or public.e_admin());
create policy "estante: admin inclui" on public.cob_livros for insert to authenticated with check (public.e_admin());
create policy "estante: admin edita"  on public.cob_livros for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "estante: admin remove" on public.cob_livros for delete to authenticated using (public.e_admin());

revoke all on public.cob_livros from anon;
grant select on public.cob_livros to authenticated;
grant insert, update, delete on public.cob_livros to authenticated;

-- 3) Os arquivos: bucket PRIVADO. Só membros cadastrados (e a admin) leem e baixam; escrita só de admin.
--    O app usa links assinados para capas e downloads, e a sessão de quem está logado para o leitor.
--    Limite de 500 MB por arquivo (plano Pro). O limite geral em Storage → Settings → "Upload file size limit" precisa ser igual ou maior.
--    Arquivos acima de 6 MB são enviados em partes (upload retomável), então quedas de conexão não perdem o envio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cob-livros', 'cob-livros', false, 524288000, array['application/pdf', 'image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "cob-livros: todos leem"   on storage.objects;
drop policy if exists "cob-livros: admin envia"  on storage.objects;
drop policy if exists "cob-livros: admin troca"  on storage.objects;
drop policy if exists "cob-livros: admin apaga"  on storage.objects;
drop policy if exists "cob-livros: membros leem" on storage.objects;
create policy "cob-livros: membros leem" on storage.objects for select to authenticated using (bucket_id = 'cob-livros' and (public.e_membro() or public.e_admin()));
create policy "cob-livros: admin envia" on storage.objects for insert to authenticated with check (bucket_id = 'cob-livros' and public.e_admin());
create policy "cob-livros: admin troca" on storage.objects for update to authenticated using (bucket_id = 'cob-livros' and public.e_admin());
create policy "cob-livros: admin apaga" on storage.objects for delete to authenticated using (bucket_id = 'cob-livros' and public.e_admin());

-- 4) Cadastro de membros do COB (login por link mágico; o app só abre depois do cadastro)
--    Quem vê: cada membro só o próprio cadastro; a admin vê todos. Ninguém altera CPF ou nascimento depois.
create table if not exists public.cob_membros (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  nome             text not null,
  cpf              text not null unique,
  email            text not null,
  whatsapp         text not null,
  nascimento       date not null,
  -- responsável (só em cadastros de 16 e 17 anos feitos até 24/11/2026; hoje a comunidade é para maiores de 18)
  resp_nome        text,
  resp_cpf         text,
  resp_telefone    text,
  resp_email       text,
  resp_parentesco  text,
  resp_imagem      boolean,
  resp_declara     boolean,
  -- aceite dos termos (data, hora, IP e navegador gravados pelo banco, não pelo aparelho)
  aceite           boolean not null default false,
  aceite_versao    text,
  aceite_em        timestamptz,
  aceite_ip        text,
  aceite_ua        text,
  criado_em        timestamptz not null default now(),
  ultimo_acesso    timestamptz
);
alter table public.cob_membros enable row level security;

create or replace function public.cpf_valido(c text) returns boolean
language plpgsql immutable as $$
declare d int[]; s int; r int; i int;
begin
  if c is null or c !~ '^\d{11}$' or c ~ '^(\d)\1{10}$' then return false; end if;
  select array_agg(substr(c, n, 1)::int order by n) into d from generate_series(1, 11) n;
  s := 0; for i in 1..9 loop s := s + d[i] * (11 - i); end loop;
  r := (s * 10) % 11; if r = 10 then r := 0; end if;
  if r <> d[10] then return false; end if;
  s := 0; for i in 1..10 loop s := s + d[i] * (12 - i); end loop;
  r := (s * 10) % 11; if r = 10 then r := 0; end if;
  return r = d[11];
end $$;

create or replace function public.cob_cabecalho(nome text) returns text
language plpgsql stable as $$
declare h json;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then return null; end;
  return h ->> nome;
end $$;

create or replace function public.cob_membros_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare idade int;
begin
  if auth.uid() is null then raise exception 'sem_sessao'; end if;
  new.user_id   := auth.uid();
  new.email     := lower(coalesce(auth.jwt() ->> 'email', new.email));
  new.nome      := btrim(regexp_replace(new.nome, '\s+', ' ', 'g'));
  new.cpf       := regexp_replace(coalesce(new.cpf, ''), '\D', '', 'g');
  new.whatsapp  := regexp_replace(coalesce(new.whatsapp, ''), '\D', '', 'g');
  if new.nome !~ '\S+\s+\S+' then raise exception 'nome_incompleto'; end if;
  if not public.cpf_valido(new.cpf) then raise exception 'cpf_invalido'; end if;
  if length(new.whatsapp) not between 10 and 13 then raise exception 'whatsapp_invalido'; end if;
  idade := extract(year from age(current_date, new.nascimento));
  if new.nascimento > current_date or idade > 110 then raise exception 'nascimento_invalido'; end if;
  -- Preceitos Oficiais 2.0 (23/11/2026): a comunidade é exclusiva para maiores de 18 anos
  if idade < 18 then raise exception 'idade_minima'; end if;
  new.resp_nome := null; new.resp_cpf := null; new.resp_telefone := null; new.resp_email := null;
  new.resp_parentesco := null; new.resp_imagem := null; new.resp_declara := null;
  if new.aceite is not true then raise exception 'sem_aceite'; end if;
  new.aceite_em := now();
  new.aceite_ip := nullif(btrim(split_part(coalesce(public.cob_cabecalho('x-forwarded-for'), ''), ',', 1)), '');
  new.aceite_ua := left(public.cob_cabecalho('user-agent'), 300);
  new.criado_em := now();
  new.ultimo_acesso := now();
  return new;
end $$;
drop trigger if exists cob_membros_antes on public.cob_membros;
create trigger cob_membros_antes before insert on public.cob_membros
  for each row execute function public.cob_membros_antes();

drop policy if exists "membros: ve o proprio ou admin" on public.cob_membros;
drop policy if exists "membros: cadastra o proprio"    on public.cob_membros;
drop policy if exists "membros: admin edita"           on public.cob_membros;
drop policy if exists "membros: apaga o proprio ou admin" on public.cob_membros;
create policy "membros: ve o proprio ou admin" on public.cob_membros for select to authenticated using (user_id = auth.uid() or public.e_admin());
create policy "membros: cadastra o proprio"    on public.cob_membros for insert to authenticated with check (user_id = auth.uid());
create policy "membros: admin edita"           on public.cob_membros for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "membros: apaga o proprio ou admin" on public.cob_membros for delete to authenticated using (user_id = auth.uid() or public.e_admin());
revoke all on public.cob_membros from anon;
grant select, insert, update, delete on public.cob_membros to authenticated;

-- 5) Registro de acessos (Marco Civil, art. 15: guardar por 6 meses). O app grava ao abrir, no máximo a cada 30 min.
create table if not exists public.cob_acessos (
  id       bigint generated always as identity primary key,
  user_id  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  em       timestamptz not null default now(),
  ip       text,
  ua       text
);
create index if not exists cob_acessos_user_em on public.cob_acessos (user_id, em desc);
create index if not exists cob_acessos_em on public.cob_acessos (em);
alter table public.cob_acessos enable row level security;

create or replace function public.cob_acessos_antes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.em := now();
  new.ip := nullif(btrim(split_part(coalesce(public.cob_cabecalho('x-forwarded-for'), ''), ',', 1)), '');
  new.ua := left(public.cob_cabecalho('user-agent'), 300);
  update public.cob_membros set ultimo_acesso = now() where user_id = new.user_id;
  -- passa dos 6 meses e um pouco: apaga (de vez em quando, para não pesar)
  if random() < 0.02 then delete from public.cob_acessos where em < now() - interval '7 months'; end if;
  return new;
end $$;
drop trigger if exists cob_acessos_antes on public.cob_acessos;
create trigger cob_acessos_antes before insert on public.cob_acessos
  for each row execute function public.cob_acessos_antes();

drop policy if exists "acessos: grava o proprio" on public.cob_acessos;
drop policy if exists "acessos: admin le"        on public.cob_acessos;
create policy "acessos: grava o proprio" on public.cob_acessos for insert to authenticated with check (user_id = auth.uid());
create policy "acessos: admin le"        on public.cob_acessos for select to authenticated using (public.e_admin());
revoke all on public.cob_acessos from anon;
grant select, insert on public.cob_acessos to authenticated;

-- 6) Quem leu ou baixou cada livro da Estante (para rastrear vazamentos). Guardado por 6 meses, como os acessos.
create table if not exists public.cob_leituras (
  id        bigint generated always as identity primary key,
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  livro_id  bigint references public.cob_livros(id) on delete set null,
  titulo    text,              -- cópia do título na hora (continua legível se o livro for removido)
  arquivo   text,
  tipo      text not null check (tipo in ('ler', 'baixar')),
  em        timestamptz not null default now(),
  ip        text,
  ua        text
);
create index if not exists cob_leituras_em on public.cob_leituras (em desc);
create index if not exists cob_leituras_user on public.cob_leituras (user_id, em desc);
create index if not exists cob_leituras_livro on public.cob_leituras (livro_id, em desc);
alter table public.cob_leituras enable row level security;

create or replace function public.cob_leituras_antes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.em := now();
  new.ip := nullif(btrim(split_part(coalesce(public.cob_cabecalho('x-forwarded-for'), ''), ',', 1)), '');
  new.ua := left(public.cob_cabecalho('user-agent'), 300);
  select l.titulo, l.arquivo into new.titulo, new.arquivo from public.cob_livros l where l.id = new.livro_id;
  if new.titulo is null then raise exception 'livro_inexistente'; end if;
  if random() < 0.02 then delete from public.cob_leituras where em < now() - interval '7 months'; end if;
  return new;
end $$;
drop trigger if exists cob_leituras_antes on public.cob_leituras;
create trigger cob_leituras_antes before insert on public.cob_leituras
  for each row execute function public.cob_leituras_antes();

drop policy if exists "leituras: membro grava a propria" on public.cob_leituras;
drop policy if exists "leituras: admin le"               on public.cob_leituras;
create policy "leituras: membro grava a propria" on public.cob_leituras for insert to authenticated with check (user_id = auth.uid() and (public.e_membro() or public.e_admin()));
create policy "leituras: admin le"               on public.cob_leituras for select to authenticated using (public.e_admin());
revoke all on public.cob_leituras from anon;
grant select, insert on public.cob_leituras to authenticated;

-- 7) Vídeo e apostilas de cada aula (a admin envia pelo app, dentro da aula). Só membros e admin assistem e baixam.
create table if not exists public.cob_aula_midia (
  id            bigint generated always as identity primary key,
  aula_id       text not null,                 -- id da aula em cob/aulas.js (ex.: a1)
  tipo          text not null check (tipo in ('video', 'apostila')),
  titulo        text not null,
  arquivo       text,                          -- caminho no bucket cob-aulas (vídeo ou apostila enviada)
  link          text,                          -- ou um link externo (YouTube não listado, Vimeo, Panda)
  nome_arquivo  text,
  tamanho       bigint,
  ordem         int not null default 0,
  criado_em     timestamptz not null default now(),
  check (arquivo is not null or link is not null)
);
create index if not exists cob_aula_midia_aula on public.cob_aula_midia (aula_id, ordem);
alter table public.cob_aula_midia enable row level security;

drop policy if exists "aula midia: membros leem"   on public.cob_aula_midia;
drop policy if exists "aula midia: admin inclui"   on public.cob_aula_midia;
drop policy if exists "aula midia: admin edita"    on public.cob_aula_midia;
drop policy if exists "aula midia: admin remove"   on public.cob_aula_midia;
create policy "aula midia: membros leem" on public.cob_aula_midia for select to authenticated using (public.e_membro() or public.e_admin());
create policy "aula midia: admin inclui" on public.cob_aula_midia for insert to authenticated with check (public.e_admin());
create policy "aula midia: admin edita"  on public.cob_aula_midia for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "aula midia: admin remove" on public.cob_aula_midia for delete to authenticated using (public.e_admin());
revoke all on public.cob_aula_midia from anon;
grant select, insert, update, delete on public.cob_aula_midia to authenticated;

-- bucket privado das aulas (apostilas, capas e, se preciso, vídeo): até 500 MB por arquivo, o mesmo limite geral do projeto
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cob-aulas', 'cob-aulas', false, 524288000, array[
  'video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v',
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png', 'image/jpeg', 'image/webp',
  'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "cob-aulas: membros leem" on storage.objects;
drop policy if exists "cob-aulas: admin envia"  on storage.objects;
drop policy if exists "cob-aulas: admin troca"  on storage.objects;
drop policy if exists "cob-aulas: admin apaga"  on storage.objects;
create policy "cob-aulas: membros leem" on storage.objects for select to authenticated using (bucket_id = 'cob-aulas' and (public.e_membro() or public.e_admin()));
create policy "cob-aulas: admin envia"  on storage.objects for insert to authenticated with check (bucket_id = 'cob-aulas' and public.e_admin());
create policy "cob-aulas: admin troca"  on storage.objects for update to authenticated using (bucket_id = 'cob-aulas' and public.e_admin());
create policy "cob-aulas: admin apaga"  on storage.objects for delete to authenticated using (bucket_id = 'cob-aulas' and public.e_admin());

-- 8) Clube do Livro: os livros estudados e as aulas de cada um. A admin cadastra e edita pelo app (aba Aulas);
--    nada disso precisa de mudança no código a cada aula nova.
--    Membros veem só as aulas publicadas (ou programadas cuja data já chegou); rascunhos só a admin vê.
create table if not exists public.cob_clube_livros (
  id         bigint generated always as identity primary key,
  titulo     text not null,
  autores    text,
  descricao  text,
  livro_id   bigint references public.cob_livros(id) on delete set null,  -- o PDF do livro na Estante
  capa       text,                                                         -- imagem própria no bucket cob-aulas (vazia = capa da Estante)
  ordem      int not null default 0,
  criado_em  timestamptz not null default now()
);
alter table public.cob_clube_livros enable row level security;

create table if not exists public.cob_clube_aulas (
  id            bigint generated always as identity primary key,
  livro         bigint not null references public.cob_clube_livros(id) on delete restrict,
  numero        int not null check (numero > 0),
  titulo        text not null,
  descricao     text,
  youtube       text check (youtube is null or youtube ~ '^[A-Za-z0-9_-]{11}$'),  -- só o ID do vídeo
  publicar_em   timestamptz,           -- data da aula; nas programadas, quando ela aparece para a turma
  paginas       text,                  -- ex.: "Até a página 79 do PDF"
  pagina_ini    int check (pagina_ini is null or pagina_ini > 0),  -- página em que o leitor abre o PDF
  livro_id      bigint references public.cob_livros(id) on delete set null,  -- outro PDF só para esta aula (vazio = o do livro)
  atividade     text,                  -- perguntas para o grimório, uma por linha
  proxima       text,                  -- aviso sobre a próxima aula
  capa          text,                  -- imagem própria no bucket cob-aulas (vazia = miniatura do YouTube)
  status        text not null default 'rascunho' check (status in ('rascunho', 'publicada', 'programada')),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (livro, numero)
);
create index if not exists cob_clube_aulas_livro on public.cob_clube_aulas (livro, numero);
alter table public.cob_clube_aulas enable row level security;

create or replace function public.cob_clube_aulas_antes() returns trigger
language plpgsql as $$
begin
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists cob_clube_aulas_antes on public.cob_clube_aulas;
create trigger cob_clube_aulas_antes before update on public.cob_clube_aulas
  for each row execute function public.cob_clube_aulas_antes();

drop policy if exists "clube livros: membros leem" on public.cob_clube_livros;
drop policy if exists "clube livros: admin inclui" on public.cob_clube_livros;
drop policy if exists "clube livros: admin edita"  on public.cob_clube_livros;
drop policy if exists "clube livros: admin remove" on public.cob_clube_livros;
create policy "clube livros: membros leem" on public.cob_clube_livros for select to authenticated using (public.e_membro() or public.e_admin());
create policy "clube livros: admin inclui" on public.cob_clube_livros for insert to authenticated with check (public.e_admin());
create policy "clube livros: admin edita"  on public.cob_clube_livros for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "clube livros: admin remove" on public.cob_clube_livros for delete to authenticated using (public.e_admin());
revoke all on public.cob_clube_livros from anon;
grant select, insert, update, delete on public.cob_clube_livros to authenticated;

drop policy if exists "clube aulas: membros leem as liberadas" on public.cob_clube_aulas;
drop policy if exists "clube aulas: admin inclui"              on public.cob_clube_aulas;
drop policy if exists "clube aulas: admin edita"               on public.cob_clube_aulas;
drop policy if exists "clube aulas: admin remove"              on public.cob_clube_aulas;
create policy "clube aulas: membros leem as liberadas" on public.cob_clube_aulas for select to authenticated using (
  public.e_admin() or (public.e_membro() and (status = 'publicada' or (status = 'programada' and publicar_em <= now()))));
create policy "clube aulas: admin inclui" on public.cob_clube_aulas for insert to authenticated with check (public.e_admin());
create policy "clube aulas: admin edita"  on public.cob_clube_aulas for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "clube aulas: admin remove" on public.cob_clube_aulas for delete to authenticated using (public.e_admin());
revoke all on public.cob_clube_aulas from anon;
grant select, insert, update, delete on public.cob_clube_aulas to authenticated;

-- primeiro livro e Aula 01 (só entram se as tabelas estiverem vazias; rodar de novo não duplica nem desfaz edições)
-- o PDF é o "História da Bruxaria" de Russell e Alexander já enviado à Estante; se não for achado, escolha no app em "Editar livro"
insert into public.cob_clube_livros (id, titulo, autores, livro_id, ordem)
overriding system value
select 1, 'História da Bruxaria', 'Jeffrey B. Russell e Brooks Alexander',
  (select l.id from public.cob_livros l
    where translate(lower(l.titulo || ' ' || coalesce(l.autor, '')), 'áàâãéêíóôõúç', 'aaaaeeiooouc') like '%historia da bruxaria%'
      and (lower(l.titulo || ' ' || coalesce(l.autor, '')) like '%russell%' or l.tamanho > 10485760)
    order by (lower(l.titulo || ' ' || coalesce(l.autor, '')) like '%russell%') desc, l.tamanho desc nulls last
    limit 1),
  1
where not exists (select 1 from public.cob_clube_livros);

insert into public.cob_clube_aulas (id, livro, numero, titulo, descricao, youtube, publicar_em, paginas, atividade, proxima, status)
overriding system value
select 1, 1, 1, 'Mentiram sobre as bruxas? | Quem construiu a imagem da bruxa?',
  E'Nesta primeira aula do Clube do Livro, investigamos como a imagem da bruxa foi construída ao longo dos séculos.\n\nEstudamos as origens da feitiçaria, as práticas mágicas das civilizações antigas, a influência do paganismo e do folclore europeu, as interpretações de Margaret Murray e os primeiros vínculos entre feitiçaria, heresia e demonologia.\n\nA proposta é compreender a diferença entre aquilo que as pessoas praticavam, aquilo em que acreditavam e aquilo de que eram acusadas.',
  'QXVc1ZMeJYU', '2026-10-31 12:00:00-03', 'Até a página 79 do PDF',
  E'Como você definia a palavra bruxa antes desta aula?\nQual é a diferença entre feitiçaria e bruxaria histórica?\nPor que determinadas tensões sociais aumentavam as acusações de bruxaria?\nQual é a principal crítica histórica à teoria de Margaret Murray?\nPor que uma acusação histórica não comprova que o acontecimento descrito realmente ocorreu?',
  'Continuação do Capítulo 3, a partir da página 80 do PDF.',
  'publicada'
where not exists (select 1 from public.cob_clube_aulas) and exists (select 1 from public.cob_clube_livros where id = 1);

-- os próximos cadastros continuam a numeração depois do 1
select setval(pg_get_serial_sequence('public.cob_clube_livros', 'id'), greatest((select max(id) from public.cob_clube_livros), 1));
select setval(pg_get_serial_sequence('public.cob_clube_aulas', 'id'), greatest((select max(id) from public.cob_clube_aulas), 1));

-- 9) Dúvidas e comentários embaixo do vídeo de cada aula do Clube do Livro.
--    Só membros (e a admin) leem e escrevem, e só em aulas que já estão liberadas para a turma.
--    O nome exibido é montado pelo banco (primeiro nome + inicial do sobrenome); ninguém escolhe o nome que aparece.
--    Cada pessoa apaga os próprios comentários; a admin apaga qualquer um. Não há edição: para corrigir, apague e escreva de novo.
create table if not exists public.cob_clube_comentarios (
  id           bigint generated always as identity primary key,
  aula         bigint not null references public.cob_clube_aulas(id) on delete cascade,
  resposta_de  bigint references public.cob_clube_comentarios(id) on delete cascade,  -- resposta a um comentário (um nível)
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome         text not null default '',
  da_admin     boolean not null default false,  -- comentário da Raquel (destaque no app)
  duvida       boolean not null default false,  -- marcado como dúvida para a Raquel
  texto        text not null check (char_length(btrim(texto)) between 1 and 2000),
  criado_em    timestamptz not null default now()
);
create index if not exists cob_clube_comentarios_aula on public.cob_clube_comentarios (aula, criado_em);
alter table public.cob_clube_comentarios enable row level security;

create or replace function public.cob_clube_comentarios_antes() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; a bigint; r bigint;
begin
  if auth.uid() is null then raise exception 'sem_sessao'; end if;
  new.user_id   := auth.uid();
  new.da_admin  := public.e_admin();
  new.texto     := btrim(new.texto);
  new.criado_em := now();
  select btrim(regexp_replace(m.nome, '\s+', ' ', 'g')) into n from public.cob_membros m where m.user_id = auth.uid();
  new.nome := case
    when n is null or n = '' then case when new.da_admin then 'Raquel' else 'Membro' end
    when position(' ' in n) = 0 then n
    else split_part(n, ' ', 1) || ' ' || left(regexp_replace(n, '^.* ', ''), 1) || '.'
  end;
  if new.resposta_de is not null then
    select c.aula, c.resposta_de into a, r from public.cob_clube_comentarios c where c.id = new.resposta_de;
    if a is distinct from new.aula then raise exception 'resposta_invalida'; end if;
    if r is not null then new.resposta_de := r; end if;   -- resposta de resposta vai para a mesma conversa
    new.duvida := false;
  end if;
  if not new.da_admin and (select count(*) from public.cob_clube_comentarios c
      where c.user_id = auth.uid() and c.criado_em > now() - interval '10 minutes') >= 8 then
    raise exception 'muitos_comentarios';
  end if;
  return new;
end $$;
drop trigger if exists cob_clube_comentarios_antes on public.cob_clube_comentarios;
create trigger cob_clube_comentarios_antes before insert on public.cob_clube_comentarios
  for each row execute function public.cob_clube_comentarios_antes();

drop policy if exists "comentarios: membros leem"        on public.cob_clube_comentarios;
drop policy if exists "comentarios: membros escrevem"    on public.cob_clube_comentarios;
drop policy if exists "comentarios: autor ou admin apaga" on public.cob_clube_comentarios;
-- a subconsulta em cob_clube_aulas respeita as regras daquela tabela: aula não liberada = sem comentários
create policy "comentarios: membros leem" on public.cob_clube_comentarios for select to authenticated using (
  (public.e_membro() or public.e_admin()) and exists (select 1 from public.cob_clube_aulas a where a.id = aula));
create policy "comentarios: membros escrevem" on public.cob_clube_comentarios for insert to authenticated with check (
  user_id = auth.uid() and (public.e_membro() or public.e_admin()) and exists (select 1 from public.cob_clube_aulas a where a.id = aula));
create policy "comentarios: autor ou admin apaga" on public.cob_clube_comentarios for delete to authenticated using (
  user_id = auth.uid() or public.e_admin());
revoke all on public.cob_clube_comentarios from anon;
grant select, insert, delete on public.cob_clube_comentarios to authenticated;

-- 10) Acesso pela mensalidade do Coven: cada cadastro tem o acesso liberado ou pausado.
--     A admin libera e pausa no app (Membros). Pausado não abre o COB nem o Grimório (a função e_membro só conta quem está liberado).
--     Na primeira vez que esta seção roda, todos os cadastros que já existiam ficam PAUSADOS (menos as admins).
--     Cadastros feitos depois entram liberados (o link do app é entregue a quem pagou a mensalidade).
--     (A seção 14, coven-kiwify.sql, muda isso: cadastro novo só entra liberado com assinatura ativa na Kiwify. Depois dela,
--      não rode este trecho sozinho de novo: ele devolveria o gatilho antigo, que libera todo cadastro novo.)
alter table public.cob_membros add column if not exists acesso boolean;
alter table public.cob_membros add column if not exists acesso_em timestamptz;
do $$
begin
  if (select column_default from information_schema.columns
      where table_schema = 'public' and table_name = 'cob_membros' and column_name = 'acesso') is null then
    update public.cob_membros m
       set acesso = exists (select 1 from public.admins a where lower(a.email) = lower(m.email)),
           acesso_em = now();
    alter table public.cob_membros alter column acesso set default true;
  end if;
end $$;
update public.cob_membros set acesso = true where acesso is null;
alter table public.cob_membros alter column acesso set not null;

-- cadastro novo sempre entra liberado (ninguém escolhe o próprio acesso); a data de cada mudança fica guardada
create or replace function public.cob_membros_acesso() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then new.acesso := true; new.acesso_em := now();
  elsif new.acesso is distinct from old.acesso then new.acesso_em := now();
  end if;
  return new;
end $$;
drop trigger if exists cob_membros_acesso on public.cob_membros;
create trigger cob_membros_acesso before insert or update on public.cob_membros
  for each row execute function public.cob_membros_acesso();

-- quem está pausado não apaga o próprio cadastro (senão bastaria se cadastrar de novo para voltar liberado)
drop policy if exists "membros: apaga o proprio ou admin" on public.cob_membros;
create policy "membros: apaga o proprio ou admin" on public.cob_membros for delete to authenticated
  using ((user_id = auth.uid() and acesso) or public.e_admin());

-- 11) Benefícios do Coven: conteúdo exclusivo e fidelidade
--     Tempo de casa: conta do dia em que a admin libera a pessoa (assinante_desde); a admin pode corrigir a data em Membros.
--     Indicação: cada membro tem um código; quem se cadastra com o código de alguém fica registrado como indicação.
--     Materiais: a admin publica pelo app; os de fidelidade só abrem a partir de N meses de casa (meses_minimos).
alter table public.cob_membros add column if not exists assinante_desde date;
alter table public.cob_membros add column if not exists codigo_indicacao text;
alter table public.cob_membros add column if not exists indicado_por_codigo text;
create unique index if not exists cob_membros_codigo on public.cob_membros (codigo_indicacao);

-- código curto e fácil de ditar: primeiro nome sem acento (até 8 letras) + 4 caracteres sem 0/O/1/I
create or replace function public.cob_novo_codigo(nome text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  base text := upper(left(regexp_replace(translate(lower(split_part(btrim(coalesce(nome, '')), ' ', 1)),
                 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc'), '[^a-z]', '', 'g'), 8));
  abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  cod text;
begin
  if base = '' then base := 'COVEN'; end if;
  loop
    cod := base || '-' || (select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '') from generate_series(1, 4));
    exit when not exists (select 1 from public.cob_membros where codigo_indicacao = cod);
  end loop;
  return cod;
end $$;

-- quem já está liberado começa a contar do dia em que foi liberado; todo mundo ganha um código
update public.cob_membros
   set assinante_desde = (coalesce(acesso_em, now()) at time zone 'America/Sao_Paulo')::date
 where acesso and assinante_desde is null;
update public.cob_membros set codigo_indicacao = public.cob_novo_codigo(nome) where codigo_indicacao is null;

-- ao liberar pela primeira vez, marca a data; cadastro novo ganha código; ninguém escolhe o próprio código
create or replace function public.cob_membros_fidelidade() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.codigo_indicacao := public.cob_novo_codigo(new.nome);
    new.indicado_por_codigo := nullif(upper(btrim(coalesce(new.indicado_por_codigo, ''))), '');
    new.assinante_desde := null;   -- no cadastro ninguém escolhe a própria data: vale o dia em que entra liberado
  else
    new.codigo_indicacao := old.codigo_indicacao;
    new.indicado_por_codigo := old.indicado_por_codigo;
  end if;
  if new.acesso and new.assinante_desde is null then
    new.assinante_desde := (now() at time zone 'America/Sao_Paulo')::date;
  end if;
  return new;
end $$;
drop trigger if exists cob_membros_fidelidade on public.cob_membros;
create trigger cob_membros_fidelidade before insert or update on public.cob_membros
  for each row execute function public.cob_membros_fidelidade();

-- indicações (quem indicou quem); a admin marca quando entregou o presente
create table if not exists public.cob_indicacoes (
  id                 bigint generated always as identity primary key,
  indicador          uuid not null references public.cob_membros(user_id) on delete cascade,
  indicado           uuid not null unique references public.cob_membros(user_id) on delete cascade,
  presente_entregue  boolean not null default false,
  criado_em          timestamptz not null default now(),
  check (indicador <> indicado)
);
alter table public.cob_indicacoes enable row level security;
drop policy if exists "indicacoes: quem indicou ou admin le" on public.cob_indicacoes;
drop policy if exists "indicacoes: admin edita"              on public.cob_indicacoes;
drop policy if exists "indicacoes: admin remove"             on public.cob_indicacoes;
create policy "indicacoes: quem indicou ou admin le" on public.cob_indicacoes for select to authenticated using (indicador = auth.uid() or public.e_admin());
create policy "indicacoes: admin edita"  on public.cob_indicacoes for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "indicacoes: admin remove" on public.cob_indicacoes for delete to authenticated using (public.e_admin());
revoke all on public.cob_indicacoes from anon;
grant select, update, delete on public.cob_indicacoes to authenticated;

-- o cadastro com código registra a indicação (código desconhecido é ignorado)
create or replace function public.cob_membros_indicacao() returns trigger
language plpgsql security definer set search_path = public as $$
declare quem uuid;
begin
  if new.indicado_por_codigo is not null then
    select user_id into quem from public.cob_membros where codigo_indicacao = new.indicado_por_codigo and user_id <> new.user_id;
    if quem is not null then
      insert into public.cob_indicacoes (indicador, indicado) values (quem, new.user_id) on conflict (indicado) do nothing;
    end if;
  end if;
  return null;
end $$;
drop trigger if exists cob_membros_indicacao on public.cob_membros;
create trigger cob_membros_indicacao after insert on public.cob_membros
  for each row execute function public.cob_membros_indicacao();

-- o formulário de cadastro confere se o código existe (só responde sim ou não)
create or replace function public.cob_codigo_existe(codigo text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.cob_membros where codigo_indicacao = upper(btrim(codigo)));
$$;
revoke all on function public.cob_codigo_existe(text) from public, anon;
grant execute on function public.cob_codigo_existe(text) to authenticated;

-- meses completos de casa de quem está usando o app (0 sem data)
create or replace function public.cob_meses_de_casa() returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select (extract(year from a) * 12 + extract(month from a))::int
                     from public.cob_membros m,
                          lateral age((now() at time zone 'America/Sao_Paulo')::date, m.assinante_desde) a
                    where m.user_id = auth.uid() and m.assinante_desde is not null), 0);
$$;
revoke all on function public.cob_meses_de_casa() from public, anon;
grant execute on function public.cob_meses_de_casa() to authenticated;

-- materiais exclusivos: kit de boas-vindas, material do mês, para imprimir, acesso antecipado e presentes de fidelidade
create table if not exists public.cob_beneficios (
  id             bigint generated always as identity primary key,
  tipo           text not null check (tipo in ('boas-vindas', 'mes', 'imprimir', 'antecipado', 'fidelidade')),
  titulo         text not null,
  descricao      text,
  arquivo        text,                -- caminho no bucket cob-beneficios
  nome_arquivo   text,
  tamanho        bigint,
  link           text,                -- ou um link (ex.: página de um curso em pré-venda)
  mes            date,                -- material do mês: o primeiro dia do mês a que pertence
  meses_minimos  int not null default 0 check (meses_minimos >= 0),
  publicado      boolean not null default false,
  ordem          int not null default 0,
  criado_em      timestamptz not null default now(),
  check (arquivo is not null or link is not null)
);
alter table public.cob_beneficios enable row level security;
drop policy if exists "beneficios: membros leem os liberados" on public.cob_beneficios;
drop policy if exists "beneficios: admin inclui"              on public.cob_beneficios;
drop policy if exists "beneficios: admin edita"               on public.cob_beneficios;
drop policy if exists "beneficios: admin remove"              on public.cob_beneficios;
create policy "beneficios: membros leem os liberados" on public.cob_beneficios for select to authenticated using (
  public.e_admin() or (public.e_membro() and publicado and meses_minimos <= public.cob_meses_de_casa()));
create policy "beneficios: admin inclui" on public.cob_beneficios for insert to authenticated with check (public.e_admin());
create policy "beneficios: admin edita"  on public.cob_beneficios for update to authenticated using (public.e_admin()) with check (public.e_admin());
create policy "beneficios: admin remove" on public.cob_beneficios for delete to authenticated using (public.e_admin());
revoke all on public.cob_beneficios from anon;
grant select, insert, update, delete on public.cob_beneficios to authenticated;

-- presentes que ainda não abriram: só o título e quando abre (sem o arquivo), para o membro ver o que vem pela frente
create or replace function public.cob_beneficios_a_caminho()
returns table (titulo text, descricao text, meses_minimos int)
language sql stable security definer set search_path = public as $$
  select b.titulo, b.descricao, b.meses_minimos from public.cob_beneficios b
   where public.e_membro() and b.publicado and b.meses_minimos > public.cob_meses_de_casa()
   order by b.meses_minimos, b.ordem, b.id;
$$;
revoke all on function public.cob_beneficios_a_caminho() from public, anon;
grant execute on function public.cob_beneficios_a_caminho() to authenticated;

-- arquivos dos benefícios: bucket privado; cada arquivo só abre para quem pode ver o material dele
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cob-beneficios', 'cob-beneficios', false, 524288000, array['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/zip'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "cob-beneficios: quem pode ver le" on storage.objects;
drop policy if exists "cob-beneficios: admin envia"      on storage.objects;
drop policy if exists "cob-beneficios: admin troca"      on storage.objects;
drop policy if exists "cob-beneficios: admin apaga"      on storage.objects;
create policy "cob-beneficios: quem pode ver le" on storage.objects for select to authenticated using (
  bucket_id = 'cob-beneficios' and (public.e_admin() or exists (select 1 from public.cob_beneficios b where b.arquivo = name)));
create policy "cob-beneficios: admin envia" on storage.objects for insert to authenticated with check (bucket_id = 'cob-beneficios' and public.e_admin());
create policy "cob-beneficios: admin troca" on storage.objects for update to authenticated using (bucket_id = 'cob-beneficios' and public.e_admin());
create policy "cob-beneficios: admin apaga" on storage.objects for delete to authenticated using (bucket_id = 'cob-beneficios' and public.e_admin());

-- 12) Planner 2027: as anotações de cada membro, sincronizadas entre os aparelhos.
--     Uma linha por campo do planner. Chaves: 'ano-2027' (2027 em uma página), '2027-03' (intenções do mês),
--     '2027-03-nova' | '-crescente' | '-cheia' | '-minguante' (pergunta de cada fase da Lua) e '2027-03-14' (anotação do dia).
--     Desde dez/2026 o app usa também (sem mudar a tabela): 'meta-2027-1' e 'meta-2027-1-passo' (metas do ano), '2027-03-metas' (metas do mês, JSON),
--     '2027-03-pr' (práticas marcadas, JSON), '2027-03-livro' (leitura do mês), '2027-08-nova-2' (segunda Lua nova do mês),
--     '2027-03-14-ri' | '-ru' | '-rs' | '-rd' (registro de ritual do dia), 'saba-2027-mabon-1' (perguntas do sabá),
--     'rev-2027-mabon-a' | '-t' | '-p' (revisão das metas nos portais) e 'retro-2027' (fechamento do ano).
--     Cada pessoa lê e escreve só as próprias linhas, e só com o acesso liberado (ou sendo admin). Nem a admin lê as anotações dos outros.
create table if not exists public.cob_planner (
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  chave          text not null check (chave ~ '^[a-z0-9-]{1,40}$'),
  texto          text not null default '' check (char_length(texto) <= 5000),
  atualizado_em  timestamptz not null default now(),
  primary key (user_id, chave)
);

-- a data da última alteração é sempre a do servidor; e um teto de linhas por pessoa (o planner de um ano usa menos de 450)
create or replace function public.cob_planner_antes() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' and (select count(*) from public.cob_planner p where p.user_id = new.user_id) >= 1500 then
    raise exception 'planner_cheio';
  end if;
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists cob_planner_antes on public.cob_planner;
create trigger cob_planner_antes before insert or update on public.cob_planner
  for each row execute function public.cob_planner_antes();

alter table public.cob_planner enable row level security;
drop policy if exists "planner: le o proprio"     on public.cob_planner;
drop policy if exists "planner: escreve o proprio" on public.cob_planner;
drop policy if exists "planner: edita o proprio"  on public.cob_planner;
drop policy if exists "planner: apaga o proprio"  on public.cob_planner;
create policy "planner: le o proprio" on public.cob_planner for select to authenticated
  using (user_id = auth.uid() and (public.e_membro() or public.e_admin()));
create policy "planner: escreve o proprio" on public.cob_planner for insert to authenticated
  with check (user_id = auth.uid() and (public.e_membro() or public.e_admin()));
create policy "planner: edita o proprio" on public.cob_planner for update to authenticated
  using (user_id = auth.uid() and (public.e_membro() or public.e_admin()))
  with check (user_id = auth.uid() and (public.e_membro() or public.e_admin()));
create policy "planner: apaga o proprio" on public.cob_planner for delete to authenticated
  using (user_id = auth.uid() and (public.e_membro() or public.e_admin()));
revoke all on public.cob_planner from anon;
grant select, insert, update, delete on public.cob_planner to authenticated;

-- 13) Cursos em áudio (podcast) na aba Aulas.
--     Um curso usa a mesma estrutura dos livros do Clube: cob_clube_livros com tipo 'curso' e as aulas em cob_clube_aulas.
--     O áudio de cada aula fica no bucket privado cob-aulas (só membros e a admin ouvem); a admin envia pelo app.
alter table public.cob_clube_livros add column if not exists tipo text not null default 'livro';
alter table public.cob_clube_livros drop constraint if exists cob_clube_livros_tipo_check;
alter table public.cob_clube_livros add constraint cob_clube_livros_tipo_check check (tipo in ('livro', 'curso'));
alter table public.cob_clube_aulas add column if not exists audio text;            -- caminho do áudio no bucket cob-aulas
alter table public.cob_clube_aulas add column if not exists audio_nome text;
alter table public.cob_clube_aulas add column if not exists audio_tamanho bigint;
alter table public.cob_clube_aulas add column if not exists audio_duracao int;     -- em segundos
alter table public.cob_clube_aulas drop constraint if exists cob_clube_aulas_audio_duracao_check;
alter table public.cob_clube_aulas add constraint cob_clube_aulas_audio_duracao_check check (audio_duracao is null or audio_duracao > 0);

-- o bucket das aulas passa a aceitar áudio (mantém tudo o que já aceitava)
update storage.buckets
   set allowed_mime_types = (select array_agg(distinct m) from unnest(coalesce(allowed_mime_types, '{}') || array['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg']) m)
 where id = 'cob-aulas';

-- 14) Assinatura do Coven pela Kiwify.
--     A function kiwify-webhook grava aqui cada compra, renovação, atraso, cancelamento e reembolso do produto Coven Strix
--     e, na mesma hora, libera ou pausa o cadastro que tem o mesmo e-mail.
--     Cadastro novo: entra liberado só se o e-mail tiver assinatura ativa (ou for de uma admin). Sem assinatura, fica
--     aguardando, e a admin pode liberar à mão em Membros (cortesia, Pix, indicação).
--     Quem já estava liberado antes desta seção continua como está.
create table if not exists public.coven_assinantes (
  email         text primary key,               -- sempre em minúsculas
  status        text not null default 'ativa',  -- ativa | atrasada | cancelada | reembolsada | chargeback
  nome          text,
  pedido_kiwify text,
  produto       text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.coven_assinantes enable row level security;
drop policy if exists "coven: ve a propria ou admin" on public.coven_assinantes;
create policy "coven: ve a propria ou admin" on public.coven_assinantes for select to authenticated
  using (email = lower(coalesce(auth.jwt() ->> 'email', '')) or public.e_admin());
-- Sem políticas de escrita: só a chave de serviço (function da Kiwify) e o painel gravam aqui.
revoke all on public.coven_assinantes from anon;
revoke insert, update, delete on public.coven_assinantes from authenticated;
grant select on public.coven_assinantes to authenticated;

-- o e-mail tem assinatura do Coven valendo? (atrasada ainda vale, como no Grimório)
create or replace function public.coven_assinatura_ativa(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.coven_assinantes
                 where email = lower(btrim(coalesce(p_email, ''))) and status in ('ativa', 'atrasada'));
$$;
revoke all on function public.coven_assinatura_ativa(text) from public, anon, authenticated;

-- cadastro novo: liberado só com assinatura ativa no mesmo e-mail (ou admin); ninguém escolhe o próprio acesso.
-- A data de cada mudança continua guardada em acesso_em.
create or replace function public.cob_membros_acesso() returns trigger
language plpgsql security definer set search_path = public as $$
declare em text;
begin
  if tg_op = 'INSERT' then
    em := lower(coalesce(auth.jwt() ->> 'email', new.email, ''));
    new.acesso := exists (select 1 from public.admins a where lower(a.email) = em)
                  or public.coven_assinatura_ativa(em);
    new.acesso_em := now();
  elsif new.acesso is distinct from old.acesso then new.acesso_em := now();
  end if;
  return new;
end $$;
drop trigger if exists cob_membros_acesso on public.cob_membros;
create trigger cob_membros_acesso before insert or update on public.cob_membros
  for each row execute function public.cob_membros_acesso();

-- Chamada pela function da Kiwify a cada aviso do produto Coven Strix. Grava a assinatura e ajusta o acesso do cadastro
-- com o mesmo e-mail, mas só quando a situação MUDA:
--   passou a valer (primeira compra, ou volta depois de cancelar)  → libera
--   deixou de valer (cancelamento, reembolso, chargeback)          → pausa (nunca pausa uma admin)
-- Renovação de quem já estava em dia não mexe em nada: se a admin pausou alguém à mão, a renovação não reabre;
-- se a admin liberou alguém por cortesia depois de um cancelamento, um segundo aviso de cancelamento não fecha.
create or replace function public.coven_aplicar_assinatura(
  p_email text, p_status text, p_nome text default null, p_pedido text default null, p_produto text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  em    text := lower(btrim(coalesce(p_email, '')));
  ant   text;
  agora boolean := p_status in ('ativa', 'atrasada');
  mudou int := 0;
begin
  if em = '' or position('@' in em) = 0 then raise exception 'email_invalido'; end if;
  if p_status is null or p_status not in ('ativa', 'atrasada', 'cancelada', 'reembolsada', 'chargeback') then raise exception 'status_invalido'; end if;

  select status into ant from public.coven_assinantes where email = em for update;
  insert into public.coven_assinantes as c (email, status, nome, pedido_kiwify, produto)
  values (em, p_status, nullif(btrim(coalesce(p_nome, '')), ''), p_pedido, p_produto)
  on conflict (email) do update
     set status = excluded.status,
         nome = coalesce(excluded.nome, c.nome),
         pedido_kiwify = coalesce(excluded.pedido_kiwify, c.pedido_kiwify),
         produto = coalesce(excluded.produto, c.produto),
         atualizado_em = now();

  if agora and (ant is null or ant not in ('ativa', 'atrasada')) then
    update public.cob_membros m set acesso = true where lower(m.email) = em and not m.acesso;
    get diagnostics mudou = row_count;
  elsif not agora and (ant is null or ant in ('ativa', 'atrasada')) then
    update public.cob_membros m set acesso = false
     where lower(m.email) = em and m.acesso
       and not exists (select 1 from public.admins a where lower(a.email) = em);
    get diagnostics mudou = row_count;
  end if;

  return jsonb_build_object(
    'anterior', ant,
    'tem_cadastro', exists (select 1 from public.cob_membros m where lower(m.email) = em),
    'acesso_mudou', mudou > 0,
    'acesso', (select m.acesso from public.cob_membros m where lower(m.email) = em limit 1));
end $$;
revoke all on function public.coven_aplicar_assinatura(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.coven_aplicar_assinatura(text, text, text, text, text) to service_role;

-- 15) Grimório Lenormand: progresso de estudo (flashcards, cartas conhecidas, anotações, quizzes e práticas de tiragem).
--     Cada pessoa lê e grava só a própria linha. Enquanto esta tabela não existir, o app guarda tudo só no aparelho.
create table if not exists public.progresso_lenormand (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  dados         jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);
alter table public.progresso_lenormand enable row level security;
drop policy if exists "lenormand proprio: ler" on public.progresso_lenormand;
drop policy if exists "lenormand proprio: criar" on public.progresso_lenormand;
drop policy if exists "lenormand proprio: editar" on public.progresso_lenormand;
create policy "lenormand proprio: ler"    on public.progresso_lenormand for select to authenticated using (user_id = auth.uid());
create policy "lenormand proprio: criar"  on public.progresso_lenormand for insert to authenticated with check (user_id = auth.uid());
create policy "lenormand proprio: editar" on public.progresso_lenormand for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.progresso_lenormand from anon;
revoke delete on public.progresso_lenormand from authenticated;
grant select, insert, update on public.progresso_lenormand to authenticated;

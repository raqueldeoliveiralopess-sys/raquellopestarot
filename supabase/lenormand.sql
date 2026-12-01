-- Grimório Lenormand: o progresso de estudo de cada pessoa, guardado na conta e igual em todos os aparelhos.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez. (É a seção 15 do cob.sql.)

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

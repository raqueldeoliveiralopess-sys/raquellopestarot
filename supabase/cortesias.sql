-- Cortesias do Coven: cadastros com o acesso sempre liberado (a Raquel paga a mensalidade ou presenteia).
-- Quem está nesta lista não é pausado pelos avisos da Kiwify (cancelamento, reembolso, contestação).
-- A admin marca e desmarca no COB, em Membros. A própria admin ainda pode pausar alguém à mão, se quiser.
-- Rode uma vez no SQL Editor do Supabase. Pode rodar de novo sem problema.

create table if not exists public.cob_cortesias (
  user_id   uuid primary key references public.cob_membros(user_id) on delete cascade,
  criado_em timestamptz not null default now()
);
alter table public.cob_cortesias enable row level security;
drop policy if exists "cortesias: admin le"     on public.cob_cortesias;
drop policy if exists "cortesias: admin marca"  on public.cob_cortesias;
drop policy if exists "cortesias: admin remove" on public.cob_cortesias;
create policy "cortesias: admin le"     on public.cob_cortesias for select to authenticated using (public.e_admin());
create policy "cortesias: admin marca"  on public.cob_cortesias for insert to authenticated with check (public.e_admin());
create policy "cortesias: admin remove" on public.cob_cortesias for delete to authenticated using (public.e_admin());
revoke all on public.cob_cortesias from anon;
grant select, insert, delete on public.cob_cortesias to authenticated;

-- ao marcar a cortesia, o acesso do cadastro abre na hora
create or replace function public.cob_cortesias_abre() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.cob_membros m set acesso = true where m.user_id = new.user_id and not m.acesso;
  return new;
end $$;
drop trigger if exists cob_cortesias_abre on public.cob_cortesias;
create trigger cob_cortesias_abre after insert on public.cob_cortesias
  for each row execute function public.cob_cortesias_abre();

-- A função chamada a cada aviso da Kiwify, igual à de coven-kiwify.sql, com uma diferença:
-- quando a assinatura deixa de valer, quem tem cortesia NÃO é pausado.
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
       and not exists (select 1 from public.admins a where lower(a.email) = em)
       and not exists (select 1 from public.cob_cortesias k where k.user_id = m.user_id);
    get diagnostics mudou = row_count;
  end if;

  return jsonb_build_object(
    'anterior', ant,
    'tem_cadastro', exists (select 1 from public.cob_membros m where lower(m.email) = em),
    'acesso_mudou', mudou > 0,
    'acesso', (select m.acesso from public.cob_membros m where lower(m.email) = em limit 1));
end $$;
revoke all on function public.coven_aplicar_assinatura(text, text, text, text, text) from public, anon, authenticated;

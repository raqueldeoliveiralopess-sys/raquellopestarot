-- Assinatura do Coven pela Kiwify: o acesso do COB abre e pausa sozinho. Cole tudo no SQL Editor do Supabase e clique em Run.
-- Pode rodar mais de uma vez. (É a seção 14 do cob.sql. Precisa das seções anteriores já rodadas, inclusive a 10.)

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

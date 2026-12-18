-- Um pedido aberto por finalidade e conta. O usuário não tem permissão de apagar
-- evidências de atendimento, alterar o status ou consultar pedidos alheios.
create table public.la_user_requests (
 ticket uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 subject text not null check (subject in ('excluir_conta','privacidade','suporte')),
 message text not null default '' check (char_length(message) <= 700),
 created_at timestamptz not null default now(),
 closed_at timestamptz
);
create unique index la_requests_active on public.la_user_requests(user_id,subject) where closed_at is null;
alter table public.la_user_requests enable row level security;
revoke all on public.la_user_requests from public, anon, authenticated;
grant select on public.la_user_requests to authenticated;
grant insert (subject, message) on public.la_user_requests to authenticated;
grant all on public.la_user_requests to service_role;
create policy "requester reads own" on public.la_user_requests for select to authenticated
 using ((select auth.uid()) = user_id);
create policy "requester submits own" on public.la_user_requests for insert to authenticated
 with check ((select auth.uid()) = user_id and closed_at is null);

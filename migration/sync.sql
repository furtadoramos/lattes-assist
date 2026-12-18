-- Lattes Assist 2.0. O cofre manual existente não é alterado.
-- Pré-requisito: bucket privado lattes-assist-vaults com operações limitadas
-- ao prefixo auth.uid() pelo RLS já usado pelo cofre manual.
create table public.user_device_sync (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  vault_id text not null check (vault_id ~ '^sync-[0-9a-f]{32}$'),
  previous_id text check (previous_id ~ '^sync-[0-9a-f]{32}$'),
  updated_at timestamptz not null default now()
);

alter table public.user_device_sync enable row level security;
revoke all on public.user_device_sync from public, anon, authenticated;
grant select on public.user_device_sync to authenticated;
grant all on public.user_device_sync to service_role;
create policy device_sync_owner_read on public.user_device_sync
  for select to authenticated using ((select auth.uid()) = user_id);

-- Toda substituição compara a revisão e o ponteiro dentro da mesma instrução.
-- O titular vem da sessão autenticada. Não se aceita identificador de usuário.
create schema la_internal;
revoke all on schema la_internal from public, anon, authenticated;
grant usage on schema la_internal to authenticated;

create function la_internal.la_sync_publish(
  expected_revision bigint, expected_vault text, new_vault text
) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  published bigint;
begin
  if caller is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if new_vault is null or new_vault !~ '^sync-[0-9a-f]{32}$'
     or expected_revision is null or expected_revision < 0
     or (expected_revision = 0 and expected_vault is not null)
     or (expected_revision > 0 and (expected_vault is null or expected_vault !~ '^sync-[0-9a-f]{32}$')) then
    raise exception 'invalid revision' using errcode = '22023';
  end if;
  if not exists (
    select 1 from storage.objects
    where bucket_id = 'lattes-assist-vaults'
      and name = caller::text || '/' || new_vault || '/header.bin'
  ) then
    raise exception 'encrypted revision not found' using errcode = '22023';
  end if;
  if expected_revision = 0 then
    insert into public.user_device_sync(user_id,revision,vault_id)
    values (caller,1,new_vault)
    on conflict(user_id) do nothing returning revision into published;
  else
    update public.user_device_sync
    set previous_id = vault_id, vault_id = new_vault, revision = revision + 1, updated_at = now()
    where user_id = caller and revision = expected_revision and vault_id = expected_vault
      and vault_id <> new_vault and previous_id is distinct from new_vault
    returning revision into published;
  end if;
  return coalesce(published,0);
end;
$$;
revoke all on function la_internal.la_sync_publish(bigint,text,text) from public, anon, authenticated;
grant execute on function la_internal.la_sync_publish(bigint,text,text) to authenticated;

create function public.la_sync_publish(expected_revision bigint, expected_vault text, new_vault text)
returns bigint language sql security invoker set search_path = ''
as $$ select la_internal.la_sync_publish(expected_revision, expected_vault, new_vault); $$;
revoke all on function public.la_sync_publish(bigint,text,text) from public, anon, authenticated;
grant execute on function public.la_sync_publish(bigint,text,text) to authenticated;

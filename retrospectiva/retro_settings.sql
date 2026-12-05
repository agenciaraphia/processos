-- Retrospectiva Raphia: fotos e enquadramento escolhidos pelo ADM
-- Rodar uma vez no SQL Editor do Supabase (projeto do Aprova).
create table if not exists public.retro_settings (
  client_id   text        not null,
  year        int         not null,
  covers      jsonb       not null default '[]'::jsonb,  -- [{url, fx, fy, z}] fotos 1 a 4 dos cards
  first_cover jsonb,                                      -- {url, fx, fy, z} capa do slide "começo de tudo"
  updated_at  timestamptz not null default now(),
  primary key (client_id, year)
);

-- O Aprova usa a chave anon direto do navegador (como nas outras tabelas).
alter table public.retro_settings enable row level security;
drop policy if exists "retro_settings_all" on public.retro_settings;
create policy "retro_settings_all" on public.retro_settings for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on public.retro_settings to anon, authenticated;

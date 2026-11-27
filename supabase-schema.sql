-- =========================================================
-- bora. — Schema do banco no Supabase
-- Rode este script no SQL Editor do seu projeto Supabase:
-- Dashboard → SQL Editor → "New query" → cole tudo → "Run"
-- =========================================================

-- =========================================================
-- 1) Tabela: profiles
--    Extende o auth.users do Supabase com dados públicos.
-- =========================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 2) Tabela: addresses
--    Endereços de entrega salvos pelo usuário.
-- =========================================================
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,            -- "Casa", "Trabalho"
  street text not null,
  city text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 3) Tabela: orders
--    Pedidos finalizados pelo usuário.
-- =========================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total numeric(10,2) not null,
  delivery_fee numeric(10,2) not null,
  status text not null default 'confirmed',
  address_summary text,             -- snapshot do endereço na hora do pedido
  created_at timestamptz not null default now()
);

-- =========================================================
-- 4) Tabela: order_items
--    Itens de cada pedido (snapshot dos dados do prato).
-- =========================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  food_id integer not null,
  food_name text not null,
  food_image text,
  restaurant_name text,
  unit_price numeric(10,2) not null,
  qty integer not null,
  addons jsonb,                     -- [{id,name,price}, ...]
  line_total numeric(10,2) not null
);

-- =========================================================
-- 5) Row Level Security (RLS)
--    Cada usuário só vê/edita seus próprios dados.
-- =========================================================

-- profiles
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- addresses
alter table public.addresses enable row level security;
drop policy if exists "addresses_select_own" on public.addresses;
drop policy if exists "addresses_insert_own" on public.addresses;
drop policy if exists "addresses_update_own" on public.addresses;
drop policy if exists "addresses_delete_own" on public.addresses;
create policy "addresses_select_own" on public.addresses
  for select using (auth.uid() = user_id);
create policy "addresses_insert_own" on public.addresses
  for insert with check (auth.uid() = user_id);
create policy "addresses_update_own" on public.addresses
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "addresses_delete_own" on public.addresses
  for delete using (auth.uid() = user_id);

-- orders
alter table public.orders enable row level security;
drop policy if exists "orders_select_own" on public.orders;
drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select using (auth.uid() = user_id);
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id);

-- order_items (acessíveis via join com orders, mas protegemos direto)
alter table public.order_items enable row level security;
drop policy if exists "items_select_own" on public.order_items;
drop policy if exists "items_insert_own" on public.order_items;
create policy "items_select_own" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );
create policy "items_insert_own" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- =========================================================
-- 6) Trigger: criar profile automaticamente no signup
--    Quando um usuário se cadastra via Supabase Auth, cria
--    uma linha em profiles com o display_name.
-- =========================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- Pronto! As tabelas profiles, addresses, orders, order_items
-- estão criadas com RLS habilitado. O app já consegue:
--  - Cadastrar/login via Supabase Auth (email+senha)
--  - Salvar pedidos finalizados
--  - Listar histórico por usuário
-- =========================================================

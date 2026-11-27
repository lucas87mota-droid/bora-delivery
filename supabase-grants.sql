GRANT SELECT, INSERT, UPDATE, DELETE 
ON public.orders, public.order_items, public.profiles, public.addresses 
TO anon, authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

alter table public.orders disable row level security;
alter table public.order_items disable row level security;
alter table public.profiles disable row level security;
alter table public.addresses disable row level security;

-- ============================================================
-- CampusCart - Supabase SQL Database & Storage Setup
-- Project: CampusCart (Student Marketplace)
-- Compatible with Supabase SQL Editor
-- ============================================================

-- 1. EXTENSIONS
create extension if not exists "pgcrypto";

-- 2. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text not null check (char_length(trim(description)) >= 10),
  price numeric(10, 2) not null default 0 check (price >= 0 and price <= 50000),
  category text not null check (category in (
    'Electronics',
    'Books & Study',
    'Hostel & Furniture',
    'Fashion',
    'Sports & Others'
  )),
  condition text not null check (condition in ('New', 'Like New', 'Good', 'Fair')),
  image_url text,
  images text[] default array[]::text[],
  seller_name text not null,
  seller_phone text not null,
  location text not null,
  status text not null default 'Available' check (status in ('Available', 'Sold')),
  created_at timestamptz not null default now()
);

-- 3. INDEXES FOR HIGH-PERFORMANCE SEARCH & FILTERING
create index if not exists idx_products_seller_id on public.products(seller_id);
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_status on public.products(status);
create index if not exists idx_products_created_at on public.products(created_at desc);

-- 4. ENABLE ROW LEVEL SECURITY (RLS)
alter table public.products enable row level security;

-- 5. RLS POLICIES FOR PRODUCTS TABLE
-- Clean up existing policies if re-running script
drop policy if exists "Allow public read access to products" on public.products;
drop policy if exists "Allow authenticated users to insert their products" on public.products;
drop policy if exists "Allow users to update their own products" on public.products;
drop policy if exists "Allow users to delete their own products" on public.products;

-- (a) Anyone (authenticated or public/guest) can view products
create policy "Allow public read access to products"
  on public.products
  for select
  using (true);

-- (b) Only authenticated users can insert products, and seller_id must match auth.uid()
create policy "Allow authenticated users to insert their products"
  on public.products
  for insert
  to authenticated
  with check (auth.uid() = seller_id);

-- (c) Only product owner can update their product (e.g., mark as Sold or edit details)
create policy "Allow users to update their own products"
  on public.products
  for update
  to authenticated
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

-- (d) Only product owner can delete their product
create policy "Allow users to delete their own products"
  on public.products
  for delete
  to authenticated
  using (auth.uid() = seller_id);

-- 6. GRANT PERMISSIONS TO POSTGREST ROLES
grant usage on schema public to anon, authenticated;
grant all on public.products to anon, authenticated;

-- 7. STORAGE BUCKET SETUP ('product-images')
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5MB limit
  array['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

-- 8. STORAGE SECURITY POLICIES
drop policy if exists "Public Access to Product Images" on storage.objects;
drop policy if exists "Authenticated users can upload product images" on storage.objects;
drop policy if exists "Users can update their uploaded images" on storage.objects;
drop policy if exists "Users can delete their uploaded images" on storage.objects;

-- (a) Anyone can view product images
create policy "Public Access to Product Images"
  on storage.objects
  for select
  using (bucket_id = 'product-images');

-- (b) Authenticated users can upload images to product-images
create policy "Authenticated users can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images');

-- (c) Authenticated users can update images
create policy "Users can update their uploaded images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images');

-- (d) Authenticated users can delete images
create policy "Users can delete their uploaded images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images');

-- 9. AUTO-CONFIRM ALL USERS
update auth.users
set email_confirmed_at = now()
where email_confirmed_at is null;

-- 10. NOTIFY POSTGREST TO RELOAD SCHEMA CACHE IMMEDIATELY
notify pgrst, 'reload schema';

-- ============================================================
-- Setup completed successfully!
-- ============================================================

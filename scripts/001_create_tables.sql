-- Enable PostGIS extension for geospatial queries
create extension if not exists postgis;

-- Create profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text unique not null,
  name text not null,
  email text,
  role text not null check (role in ('user', 'driver', 'admin')),
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_select_all_for_admin" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Create drivers table
create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.profiles(id) on delete cascade,
  vehicle_type text not null check (vehicle_type in ('auto', 'mini', 'sedan', 'suv')),
  vehicle_number text not null,
  vehicle_model text,
  vehicle_color text,
  license_number text not null,
  license_expiry date,
  rating numeric(3, 2) default 5.0,
  total_rides integer default 0,
  status text not null default 'offline' check (status in ('online', 'offline', 'on_ride', 'inactive')),
  current_location geography(Point, 4326),
  is_approved boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.drivers enable row level security;

create policy "drivers_select_own" on public.drivers for select using (auth.uid() = user_id);
create policy "drivers_update_own" on public.drivers for update using (auth.uid() = user_id);
create policy "drivers_select_all" on public.drivers for select using (true);
create policy "drivers_select_all_for_admin" on public.drivers for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "drivers_update_all_for_admin" on public.drivers for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Create rides table
create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  driver_id uuid references public.drivers(id) on delete set null,
  vehicle_type text not null check (vehicle_type in ('auto', 'mini', 'sedan', 'suv')),
  pickup_location geography(Point, 4326) not null,
  pickup_address text not null,
  drop_location geography(Point, 4326) not null,
  drop_address text not null,
  status text not null default 'requested' check (
    status in ('requested', 'accepted', 'arrived', 'started', 'completed', 'cancelled')
  ),
  fare numeric(10, 2),
  distance numeric(10, 2),
  duration integer,
  otp text,
  cancellation_reason text,
  cancelled_by uuid references public.profiles(id),
  rating integer check (rating >= 1 and rating <= 5),
  review text,
  created_at timestamptz default now(),
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz
);

alter table public.rides enable row level security;

create policy "rides_select_own_user" on public.rides for select using (auth.uid() = user_id);
create policy "rides_insert_own" on public.rides for insert with check (auth.uid() = user_id);
create policy "rides_update_own_user" on public.rides for update using (auth.uid() = user_id);
create policy "rides_select_own_driver" on public.rides for select using (
  exists (select 1 from public.drivers where id = rides.driver_id and user_id = auth.uid())
);
create policy "rides_update_own_driver" on public.rides for update using (
  exists (select 1 from public.drivers where id = rides.driver_id and user_id = auth.uid())
);
create policy "rides_select_all_for_admin" on public.rides for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Create payments table
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  amount numeric(10, 2) not null,
  status text not null default 'pending' check (
    status in ('pending', 'processing', 'completed', 'failed', 'refunded')
  ),
  payment_method text default 'razorpay',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  failure_reason text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

alter table public.payments enable row level security;

create policy "payments_select_own" on public.payments for select using (
  exists (
    select 1 from public.rides
    where rides.id = payments.ride_id and rides.user_id = auth.uid()
  )
);
create policy "payments_insert_own" on public.payments for insert with check (
  exists (
    select 1 from public.rides
    where rides.id = payments.ride_id and rides.user_id = auth.uid()
  )
);
create policy "payments_select_driver" on public.payments for select using (
  exists (
    select 1 from public.rides r
    join public.drivers d on r.driver_id = d.id
    where r.id = payments.ride_id and d.user_id = auth.uid()
  )
);
create policy "payments_select_all_for_admin" on public.payments for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Create ride_tracking table for real-time location updates
create table if not exists public.ride_tracking (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  driver_location geography(Point, 4326) not null,
  timestamp timestamptz default now()
);

alter table public.ride_tracking enable row level security;

create policy "tracking_select_own_user" on public.ride_tracking for select using (
  exists (
    select 1 from public.rides
    where rides.id = ride_tracking.ride_id and rides.user_id = auth.uid()
  )
);
create policy "tracking_select_own_driver" on public.ride_tracking for select using (
  exists (
    select 1 from public.rides r
    join public.drivers d on r.driver_id = d.id
    where r.id = ride_tracking.ride_id and d.user_id = auth.uid()
  )
);
create policy "tracking_insert_own_driver" on public.ride_tracking for insert with check (
  exists (
    select 1 from public.rides r
    join public.drivers d on r.driver_id = d.id
    where r.id = ride_tracking.ride_id and d.user_id = auth.uid()
  )
);

-- Create indexes for performance
create index if not exists idx_drivers_location on public.drivers using gist(current_location);
create index if not exists idx_drivers_status on public.drivers(status);
create index if not exists idx_rides_user_id on public.rides(user_id);
create index if not exists idx_rides_driver_id on public.rides(driver_id);
create index if not exists idx_rides_status on public.rides(status);
create index if not exists idx_rides_created_at on public.rides(created_at desc);
create index if not exists idx_payments_ride_id on public.payments(ride_id);
create index if not exists idx_ride_tracking_ride_id on public.ride_tracking(ride_id);
create index if not exists idx_ride_tracking_timestamp on public.ride_tracking(timestamp desc);

-- Create function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Create triggers for updated_at
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

drop trigger if exists drivers_updated_at on public.drivers;
create trigger drivers_updated_at
  before update on public.drivers
  for each row
  execute function public.handle_updated_at();

-- Create function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, phone, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'phone', new.phone),
    coalesce(new.raw_user_meta_data ->> 'name', 'User'),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'user')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

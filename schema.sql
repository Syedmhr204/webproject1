create extension if not exists pgcrypto;

create table if not exists public.users (
    id uuid primary key default gen_random_uuid(),
    email text not null unique,
    password_hash text not null,
    role text not null default 'customer' check (role in ('customer', 'trainer', 'admin')),
    full_name text,
    phone_number text,
    address text,
    age integer check (age between 1 and 120),
    gender text,
    height_cm numeric(6, 2) check (height_cm > 0),
    weight_kg numeric(6, 2) check (weight_kg > 0),
    activity_level numeric(4, 3) check (activity_level > 0),
    fitness_goal text,
    neck_cm numeric(6, 2) check (neck_cm > 0),
    waist_cm numeric(6, 2) check (waist_cm > 0),
    hip_cm numeric(6, 2) check (hip_cm > 0),
    created_at timestamptz not null default now()
);

create table if not exists public.trainers (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    specializations text,
    location text,
    bio text,
    image_url text,
    session_price numeric(10, 2) check (session_price >= 0),
    active boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.bookings (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users(id) on delete cascade,
    trainer_id uuid not null references public.trainers(id),
    session_date date not null,
    session_time time not null,
    status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
    created_at timestamptz not null default now(),
    unique (trainer_id, session_date, session_time)
);

alter table public.users enable row level security;
alter table public.trainers enable row level security;
alter table public.bookings enable row level security;

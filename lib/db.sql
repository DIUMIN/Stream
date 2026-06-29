-- Запустить в Supabase SQL Editor

create table teachers (
  id uuid references auth.users primary key,
  email text unique not null,
  name text,
  created_at timestamptz default now()
);

create table rooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references teachers(id) on delete cascade,
  name text not null,
  code text unique not null default substr(md5(random()::text), 1, 8),
  is_active boolean default false,
  settings jsonb default '{}',
  created_at timestamptz default now()
);

create table camera_presets (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references teachers(id) on delete cascade,
  name text not null,
  shape text default 'round',
  size integer default 100,
  x float default 0.85,
  y float default 0.85,
  border text default 'none',
  is_default boolean default false
);

create table materials (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references teachers(id) on delete cascade,
  name text not null,
  file_url text,
  file_type text,
  created_at timestamptz default now()
);

-- RLS
alter table teachers enable row level security;
alter table rooms enable row level security;
alter table camera_presets enable row level security;
alter table materials enable row level security;

create policy "teacher own data" on teachers for all using (auth.uid() = id);
create policy "teacher own rooms" on rooms for all using (auth.uid() = teacher_id);
create policy "teacher own presets" on camera_presets for all using (auth.uid() = teacher_id);
create policy "teacher own materials" on materials for all using (auth.uid() = teacher_id);
create policy "room public read" on rooms for select using (true);

-- Auto-create teacher profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into teachers (id, email) values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

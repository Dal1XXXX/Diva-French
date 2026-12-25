-- =============================================================
--  Le petit café — база данных Supabase
--  Как запустить: Supabase → SQL Editor → New query →
--  вставьте ВЕСЬ этот файл → замените email в самом конце → Run.
-- =============================================================

-- 1. Ученики (одна строка = один ученик)
create table if not exists public.students (
  id           uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  tg_id        bigint,
  username     text,
  name         text,
  goal         text,
  state        jsonb  not null default '{}'::jsonb,      -- весь прогресс ученика
  unlocked     text[] not null default array['A1'],     -- открытые уровни (меняет только владелец)
  level        text   default 'A1',
  cups_total   int    default 0,
  streak       int    default 0,
  lessons_done int    default 0,
  words        int    default 0,
  accuracy     int    default 0,
  last_active  date,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- 2. Журнал активности (что и когда делал ученик)
create table if not exists public.activity (
  id          bigint generated always as identity primary key,
  student_id  uuid not null default auth.uid() references public.students(id) on delete cascade,
  what        text not null check (char_length(what) <= 200),
  created_at  timestamptz default now()
);
create index if not exists activity_student_idx on public.activity (student_id, created_at desc);

-- 3. Рисунки из «Carnet de croquis»
create table if not exists public.drawings (
  id          bigint generated always as identity primary key,
  student_id  uuid not null default auth.uid() references public.students(id) on delete cascade,
  fr          text,
  ru          text,
  img         text check (char_length(img) < 200000),
  created_at  timestamptz default now()
);
create index if not exists drawings_student_idx on public.drawings (student_id, created_at);

-- 4. Песни для караоке (добавляет владелец)
create table if not exists public.songs (
  id          bigint generated always as identity primary key,
  title       text not null,
  artist      text,
  url         text,
  lines       jsonb not null default '[]'::jsonb,
  created_at  timestamptz default now()
);

-- 5. Владельцы кафе (email-адреса, которым открыт кабинет)
create table if not exists public.admins (
  email text primary key
);

-- Проверка «это владелец?»
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'));
$$;

-- Ученик не может сам открыть себе уровни — это делает только владелец
create or replace function public.students_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.unlocked := array['A1'];
  elsif not public.is_admin() then
    new.unlocked := old.unlocked;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists students_guard on public.students;
create trigger students_guard before insert or update on public.students
for each row execute function public.students_guard();

-- Защита: Row Level Security
alter table public.students enable row level security;
alter table public.activity enable row level security;
alter table public.drawings enable row level security;
alter table public.songs    enable row level security;
alter table public.admins   enable row level security;   -- без политик: из приложения не читается

drop policy if exists "students read"   on public.students;
drop policy if exists "students insert" on public.students;
drop policy if exists "students update" on public.students;
create policy "students read"   on public.students for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "students insert" on public.students for insert to authenticated with check (id = auth.uid());
create policy "students update" on public.students for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists "activity insert" on public.activity;
drop policy if exists "activity read"   on public.activity;
create policy "activity insert" on public.activity for insert to authenticated with check (student_id = auth.uid());
create policy "activity read"   on public.activity for select to authenticated using (student_id = auth.uid() or public.is_admin());

drop policy if exists "drawings insert" on public.drawings;
drop policy if exists "drawings read"   on public.drawings;
drop policy if exists "drawings delete" on public.drawings;
create policy "drawings insert" on public.drawings for insert to authenticated with check (student_id = auth.uid());
create policy "drawings read"   on public.drawings for select to authenticated using (student_id = auth.uid() or public.is_admin());
create policy "drawings delete" on public.drawings for delete to authenticated using (student_id = auth.uid());

drop policy if exists "songs read"   on public.songs;
drop policy if exists "songs insert" on public.songs;
drop policy if exists "songs delete" on public.songs;
create policy "songs read"   on public.songs for select to authenticated using (true);
create policy "songs insert" on public.songs for insert to authenticated with check (public.is_admin());
create policy "songs delete" on public.songs for delete to authenticated using (public.is_admin());

-- Права доступа для приложения
grant usage on schema public to authenticated;
grant select, insert, update on public.students to authenticated;
grant select, insert         on public.activity to authenticated;
grant select, insert, delete on public.drawings to authenticated;
grant select, insert, delete on public.songs    to authenticated;
grant usage on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;

-- =============================================================
--  ВАЖНО: впишите сюда ВАШ email (тот же, что вы создадите
--  в Authentication → Users для входа в кабинет владельца)
-- =============================================================
insert into public.admins (email) values ('ВАШ_EMAIL@gmail.com')
on conflict do nothing;


-- =============================================================
--  Дополнение (декабрь 2026): тексты учеников, экзамены
-- =============================================================
create table if not exists public.writings (
  id bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references public.students(id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) <= 40),
  title text check (char_length(title) <= 200),
  body text not null check (char_length(body) between 1 and 8000),
  words int default 0,
  score int check (score between 0 and 100),
  created_at timestamptz not null default now()
);
create index if not exists writings_student_idx on public.writings (student_id, created_at desc);
create table if not exists public.exams (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  level text not null check (level in ('A1','A2','B1','B2','C1','C2')),
  parts jsonb not null, score int not null check (score between 0 and 100), passed boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists exams_student_idx on public.exams (student_id, created_at desc);
alter table public.writings enable row level security;
alter table public.exams enable row level security;
drop policy if exists "writings read" on public.writings;
drop policy if exists "writings insert" on public.writings;
drop policy if exists "exams read" on public.exams;
create policy "writings read" on public.writings for select to authenticated using (student_id = (select auth.uid()) or public.is_admin());
create policy "writings insert" on public.writings for insert to authenticated with check (student_id = (select auth.uid()));
create policy "exams read" on public.exams for select to authenticated using (student_id = (select auth.uid()) or public.is_admin());
revoke all on public.writings, public.exams from anon, authenticated;
grant select, insert on public.writings to authenticated;
grant select on public.exams to authenticated;

-- Экзамен засчитывает сервер: баллы 0–25 за часть, нужно 50 всего и не меньше 5 в каждой; открывает следующий уровень
create or replace function public.submit_exam(p_level text, p_parts jsonb) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare
  uid uuid := auth.uid(); lv text[] := array['A1','A2','B1','B2','C1','C2'];
  i int; k text; v numeric; total numeric := 0; ok boolean := true; nxt text; un text[];
begin
  if uid is null then raise exception 'not signed in'; end if;
  i := array_position(lv, p_level);
  if i is null then raise exception 'bad level'; end if;
  select unlocked into un from public.students where id = uid;
  if un is null or not (p_level = any(un)) then raise exception 'level is locked'; end if;
  foreach k in array array['co','ce','pe','po'] loop
    v := (p_parts ->> k)::numeric;
    if v is null or v < 0 or v > 25 then raise exception 'bad part'; end if;
    total := total + v; if v < 5 then ok := false; end if;
  end loop;
  ok := ok and total >= 50;
  insert into public.exams (student_id, level, parts, score, passed)
  values (uid, p_level, jsonb_build_object('co', p_parts->'co', 'ce', p_parts->'ce', 'pe', p_parts->'pe', 'po', p_parts->'po'), round(total)::int, ok);
  if ok and i < 6 then
    nxt := lv[i + 1];
    if not (nxt = any(un)) then
      perform set_config('app.exam_unlock', 'on', true);
      update public.students set unlocked = array_append(unlocked, nxt) where id = uid;
      perform set_config('app.exam_unlock', '', true);
    end if;
  end if;
  return json_build_object('score', round(total)::int, 'passed', ok, 'unlocked', (select unlocked from public.students where id = uid));
end $function$;
revoke all on function public.submit_exam(text, jsonb) from public, anon;
grant execute on function public.submit_exam(text, jsonb) to authenticated;

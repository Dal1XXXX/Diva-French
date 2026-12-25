-- Курс начинается с A2: открывает A2 всем ученикам, нынешним и новым. Ничего не удаляет.
-- СТАТУС: ещё не выполнено в базе french-cafe (ждёт подтверждения владельца).
alter table public.students alter column unlocked set default array['A1','A2'];
create or replace function public.students_guard() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
begin
  if tg_op = 'INSERT' then
    new.unlocked := array['A1','A2'];
  elsif not public.is_admin() and coalesce(current_setting('app.exam_unlock', true), '') <> 'on' then
    new.unlocked := old.unlocked;
  end if;
  new.updated_at := now();
  return new;
end $function$;
select set_config('app.exam_unlock', 'on', true);
update public.students s set unlocked = array_append(s.unlocked, 'A2') where not ('A2' = any(s.unlocked));
select set_config('app.exam_unlock', '', true);

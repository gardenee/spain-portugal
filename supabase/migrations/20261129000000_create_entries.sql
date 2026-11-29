-- 공유 저장소: 할 일 체크, 메모, 예약/할 일 편집 내용
create table if not exists public.entries (
  kind text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (kind, id)
);

alter table public.entries enable row level security;

-- 링크만 아는 사람끼리 쓰는 앱이라 anon 키에 읽기/쓰기 허용
create policy "anon read" on public.entries for select to anon using (true);
create policy "anon write" on public.entries for insert to anon with check (true);
create policy "anon update" on public.entries for update to anon using (true) with check (true);

alter publication supabase_realtime add table public.entries;

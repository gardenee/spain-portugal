-- 사진 저장소: 링크만 아는 사람끼리 쓰는 앱이라 anon 키로 읽기/올리기/지우기 허용
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "photos read" on storage.objects for select to anon using (bucket_id = 'photos');
create policy "photos upload" on storage.objects for insert to anon with check (bucket_id = 'photos');
create policy "photos delete" on storage.objects for delete to anon using (bucket_id = 'photos');

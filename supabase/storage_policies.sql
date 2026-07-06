-- =========================================================
-- UMER ENTERPRISES — Storage bucket + policies
-- Run AFTER schema.sql, in the Supabase SQL editor.
-- =========================================================

-- Create the private bucket used for all customer uploads.
-- `public = false` is critical: files must never be reachable by a
-- guessable public URL. All access goes through signed URLs the
-- admin app generates on demand (see src/services/adminService.js).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'customer-uploads',
  'customer-uploads',
  false,
  104857600, -- 100 MB, matches MAX_FILE_SIZE_BYTES in the frontend
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed'
  ]
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Anonymous customers may upload (INSERT) new objects into the bucket,
-- but can never list, read, update, or delete anything afterward —
-- this is what enforces "customers cannot browse or re-download files".
create policy "anon can upload files"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'customer-uploads');

-- Admins can do everything: list, read (via signed URL), update, delete.
create policy "admins manage storage objects"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'customer-uploads' and public.is_admin())
  with check (bucket_id = 'customer-uploads' and public.is_admin());

-- Note: signed URLs generated via supabase.storage.createSignedUrl()
-- bypass the SELECT policy above by design (they carry their own
-- short-lived token), which is how the admin PreviewModal opens files
-- without granting the anon role blanket read access.

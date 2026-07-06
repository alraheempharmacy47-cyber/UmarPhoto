// supabase/functions/cleanup-expired/index.ts
//
// Scheduled Edge Function that permanently deletes uploads whose
// expires_at has passed: removes the object from Storage AND the
// database row, and writes an activity_logs entry for each.
//
// Deploy:   supabase functions deploy cleanup-expired
// Schedule: supabase functions schedule cleanup-expired --cron "*/15 * * * *"
// (Requires SUPABASE_SERVICE_ROLE_KEY as a function secret — it needs to
// bypass RLS to delete arbitrary customer rows/objects.)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const BUCKET = 'customer-uploads';

Deno.serve(async (req) => {
  // Simple shared-secret check so this endpoint can't be triggered by
  // anyone who finds the URL. Set CLEANUP_SECRET as a function secret
  // and pass it as `?secret=...` from the scheduler.
  const secret = new URL(req.url).searchParams.get('secret');
  if (secret !== Deno.env.get('CLEANUP_SECRET')) {
    return new Response('Unauthorized', { status: 401 });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const nowIso = new Date().toISOString();

  // Anything past its expiry that hasn't already been deleted.
  const { data: expired, error: fetchError } = await supabase
    .from('uploads')
    .select('id, job_id, storage_path')
    .lt('expires_at', nowIso);

  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), { status: 500 });
  }

  let deletedCount = 0;
  const errors: string[] = [];

  for (const upload of expired ?? []) {
    const { error: storageError } = await supabase.storage.from(BUCKET).remove([upload.storage_path]);
    // Continue even if the storage object is already gone — the goal
    // is a clean database, and a missing object is not a fatal error.
    if (storageError && !storageError.message.includes('not found')) {
      errors.push(`storage ${upload.job_id}: ${storageError.message}`);
      continue;
    }

    const { error: dbError } = await supabase.from('uploads').delete().eq('id', upload.id);
    if (dbError) {
      errors.push(`db ${upload.job_id}: ${dbError.message}`);
      continue;
    }

    await supabase.from('activity_logs').insert({
      upload_id: upload.id,
      job_id: upload.job_id,
      action: 'expired',
      details: { reason: 'auto-delete after 24h TTL' },
    });

    deletedCount += 1;
  }

  return new Response(
    JSON.stringify({ checked: expired?.length ?? 0, deleted: deletedCount, errors }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});

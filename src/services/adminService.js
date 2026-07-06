import { supabase } from './supabaseClient.js';
import { STORAGE_BUCKET, UPLOAD_STATUS } from '../config/constants.js';

/**
 * Fetches uploads for the admin table with search, filter, sort and
 * pagination applied server-side via PostgREST query params.
 *
 * @param {object} opts
 * @param {string} [opts.searchTerm] - matches job id, customer name, phone, or filename
 * @param {string} [opts.category]
 * @param {string} [opts.status]
 * @param {string} [opts.dateFrom] - ISO date, inclusive
 * @param {string} [opts.dateTo] - ISO date, inclusive
 * @param {{column: string, ascending: boolean}} [opts.sort]
 * @param {number} [opts.page] - zero-based
 * @param {number} [opts.pageSize]
 */
export async function fetchUploads(opts = {}) {
  const {
    searchTerm = '',
    category = '',
    status = '',
    dateFrom = '',
    dateTo = '',
    sort = { column: 'uploaded_at', ascending: false },
    page = 0,
    pageSize = 20,
  } = opts;

  let query = supabase.from('uploads').select('*', { count: 'exact' });

  if (searchTerm) {
    const term = searchTerm.trim();
    query = query.or(
      `job_id.ilike.%${term}%,customer_name.ilike.%${term}%,phone.ilike.%${term}%,original_filename.ilike.%${term}%`
    );
  }
  if (category) query = query.eq('category', category);
  if (status) query = query.eq('status', status);
  if (dateFrom) query = query.gte('uploaded_at', dateFrom);
  if (dateTo) query = query.lte('uploaded_at', dateTo);

  query = query
    .order(sort.column, { ascending: sort.ascending })
    .range(page * pageSize, page * pageSize + pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: data, total: count };
}

/** Returns a short-lived signed URL so the admin can preview or download a file. */
export async function getSignedUrl(storagePath, expiresInSeconds = 300) {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

/** Marks a job as printed and stamps printed_at — powers the print analytics. */
export async function markAsPrinted(uploadId) {
  const { data, error } = await supabase
    .from('uploads')
    .update({ status: UPLOAD_STATUS.PRINTED, printed_at: new Date().toISOString() })
    .eq('id', uploadId)
    .select()
    .single();
  if (error) throw error;
  await logActivity(uploadId, 'printed');
  return data;
}

/** Renames the customer-facing original filename shown in the admin table. */
export async function renameUpload(uploadId, newName) {
  const { data, error } = await supabase
    .from('uploads')
    .update({ original_filename: newName })
    .eq('id', uploadId)
    .select()
    .single();
  if (error) throw error;
  await logActivity(uploadId, 'renamed', { newName });
  return data;
}

/** Permanently deletes both the storage object and its database row. */
export async function deleteUpload(upload) {
  const { error: storageError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([upload.storage_path]);
  if (storageError) throw storageError;

  const { error: dbError } = await supabase.from('uploads').delete().eq('id', upload.id);
  if (dbError) throw dbError;

  await logActivity(upload.id, 'deleted');
}

/** Writes an entry to activity_logs for auditing admin actions. */
export async function logActivity(uploadId, action, details = {}) {
  const { data: userData } = await supabase.auth.getUser();
  await supabase.from('activity_logs').insert({
    upload_id: uploadId,
    action,
    actor_id: userData?.user?.id ?? null,
    details,
  });
}

/** CRUD helpers for the categories admin screen. */
export async function fetchAllCategories() {
  const { data, error } = await supabase.from('categories').select('*').order('sort_order');
  if (error) throw error;
  return data;
}

export async function upsertCategory(category) {
  const { data, error } = await supabase.from('categories').upsert(category).select().single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

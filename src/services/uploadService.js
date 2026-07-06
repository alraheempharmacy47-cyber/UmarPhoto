import { supabase } from './supabaseClient.js';
import { sanitizeFilename } from '../utils/fileValidation.js';
import { formatJobId } from '../utils/jobId.js';
import { STORAGE_BUCKET, FILE_TTL_HOURS, UPLOAD_STATUS } from '../config/constants.js';

/**
 * Uploads a single file to Supabase Storage and writes its metadata row.
 * Progress is reported through onProgress(percent) using XHR under the hood
 * (the supabase-js storage client proxies through fetch, so for real
 * progress events we hit the Storage REST endpoint directly).
 *
 * @param {File} file
 * @param {{customerName: string, phone: string, category: string, remarks: string, jobId: string}} meta
 * @param {(percent: number, loadedBytes: number, totalBytes: number) => void} onProgress
 * @param {AbortSignal} signal - used to support "Cancel Upload"
 */
export async function uploadFile(file, meta, onProgress, signal) {
  const storedFilename = sanitizeFilename(file.name);
  const datePath = new Date().toISOString().slice(0, 10); // YYYY-MM-DD folder for tidy storage
  const storagePath = `${datePath}/${storedFilename}`;

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData?.session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY;
  const uploadUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${storagePath}`;

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', import.meta.env.VITE_SUPABASE_ANON_KEY);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('x-upsert', 'false');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress?.(percent, event.loaded, event.total);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed (${xhr.status}): ${xhr.responseText}`));
    };
    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.onabort = () => reject(new DOMException('Upload cancelled', 'AbortError'));

    if (signal) {
      signal.addEventListener('abort', () => xhr.abort());
    }

    xhr.send(file);
  });

  const now = new Date();
  const expiresAt = new Date(now.getTime() + FILE_TTL_HOURS * 60 * 60 * 1000);
  const ext = storedFilename.split('.').pop();

  const { data: row, error } = await supabase
    .from('uploads')
    .insert({
      job_id: meta.jobId,
      customer_name: meta.customerName,
      phone: meta.phone,
      category: meta.category,
      remarks: meta.remarks || null,
      original_filename: file.name,
      stored_filename: storedFilename,
      storage_path: storagePath,
      size_bytes: file.size,
      extension: ext,
      mime_type: file.type,
      status: UPLOAD_STATUS.RECEIVED,
      uploaded_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
      user_agent: navigator.userAgent,
    })
    .select()
    .single();

  if (error) throw error;
  return row;
}

/**
 * Reserves the next sequential job ID for today by calling the
 * `next_job_sequence` Postgres RPC, then formats it as UE-YYYYMMDD-0001.
 * Doing the increment in the database avoids race conditions between
 * simultaneous customers.
 */
export async function reserveJobId() {
  const { data, error } = await supabase.rpc('next_job_sequence');
  if (error) throw error;
  return formatJobId(data);
}

/** Fetches the active list of categories customers can choose from. */
export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data;
}

/**
 * Looks up the public-safe status of a single job the customer just submitted.
 * Only returns fields relevant to the confirmation screen — never a file URL,
 * since customers are not permitted to reopen their own uploads.
 */
export async function fetchJobStatus(jobId) {
  const { data, error } = await supabase
    .from('uploads')
    .select('job_id, status, uploaded_at, expires_at, original_filename, category')
    .eq('job_id', jobId)
    .single();
  if (error) throw error;
  return data;
}

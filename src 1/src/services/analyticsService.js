import { supabase } from './supabaseClient.js';
import { UPLOAD_STATUS } from '../config/constants.js';

/** Returns start-of-day ISO string for a given Date (local time). */
function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Headline dashboard cards: today's uploads, pending, printed, expired,
 * deleted, and total storage used (sums size_bytes of live rows).
 */
export async function fetchDashboardSummary() {
  const todayStart = startOfDay(new Date()).toISOString();

  const [today, pending, printed, expired, storage] = await Promise.all([
    supabase.from('uploads').select('id', { count: 'exact', head: true }).gte('uploaded_at', todayStart),
    supabase.from('uploads').select('id', { count: 'exact', head: true }).eq('status', UPLOAD_STATUS.PENDING),
    supabase.from('uploads').select('id', { count: 'exact', head: true }).eq('status', UPLOAD_STATUS.PRINTED),
    supabase.from('uploads').select('id', { count: 'exact', head: true }).eq('status', UPLOAD_STATUS.EXPIRED),
    supabase.from('uploads').select('size_bytes'),
  ]);

  // Deleted jobs live in activity_logs since their upload row is removed on delete.
  const { count: deletedCount } = await supabase
    .from('activity_logs')
    .select('id', { count: 'exact', head: true })
    .eq('action', 'deleted');

  const storageBytes = (storage.data || []).reduce((sum, row) => sum + (row.size_bytes || 0), 0);

  return {
    todayUploads: today.count ?? 0,
    pending: pending.count ?? 0,
    printed: printed.count ?? 0,
    expired: expired.count ?? 0,
    deleted: deletedCount ?? 0,
    storageBytes,
  };
}

/**
 * Generic time-bucketed count of uploads, grouped client-side after
 * fetching timestamps in range. Fine at this scale (thousands of rows);
 * for very large volumes, replace with a Postgres RPC that does the
 * bucketing server-side (see supabase/schema.sql for a starting point).
 */
async function bucketedCounts(table, dateColumn, filters, from, to, granularity) {
  let query = supabase.from(table).select(dateColumn).gte(dateColumn, from).lte(dateColumn, to);
  Object.entries(filters || {}).forEach(([col, val]) => {
    query = query.eq(col, val);
  });
  const { data, error } = await query;
  if (error) throw error;

  const buckets = new Map();
  for (const row of data) {
    const d = new Date(row[dateColumn]);
    let key;
    if (granularity === 'day') {
      key = d.toISOString().slice(0, 10);
    } else if (granularity === 'week') {
      const monday = new Date(d);
      const dayNum = (monday.getDay() + 6) % 7;
      monday.setDate(monday.getDate() - dayNum);
      key = monday.toISOString().slice(0, 10);
    } else {
      key = d.toISOString().slice(0, 7); // YYYY-MM
    }
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  return Array.from(buckets.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([period, count]) => ({ period, count }));
}

/** Upload volume over time — powers the "Daily/Weekly/Monthly Uploads" charts. */
export async function fetchUploadTrend(granularity = 'day', rangeDays = 30) {
  const to = new Date().toISOString();
  const from = new Date(Date.now() - rangeDays * 86_400_000).toISOString();
  return bucketedCounts('uploads', 'uploaded_at', null, from, to, granularity);
}

/**
 * Print job counts over time, filtered to a custom date range.
 * This is what backs the admin's "print jobs completed" reporting —
 * daily / weekly / monthly breakdowns, or any arbitrary from/to range.
 *
 * @param {'day'|'week'|'month'} granularity
 * @param {string} from - ISO date/time, inclusive
 * @param {string} to - ISO date/time, inclusive
 */
export async function fetchPrintJobTrend(granularity, from, to) {
  return bucketedCounts('uploads', 'printed_at', { status: UPLOAD_STATUS.PRINTED }, from, to, granularity);
}

/** Total print jobs completed within an arbitrary date range (for the summary card). */
export async function fetchPrintJobTotal(from, to) {
  const { count, error } = await supabase
    .from('uploads')
    .select('id', { count: 'exact', head: true })
    .eq('status', UPLOAD_STATUS.PRINTED)
    .gte('printed_at', from)
    .lte('printed_at', to);
  if (error) throw error;
  return count ?? 0;
}

/** Convenience presets used by the dashboard's date-range control. */
export function getPresetRange(preset) {
  const now = new Date();
  const to = now.toISOString();
  let from;
  if (preset === 'today') from = startOfDay(now);
  else if (preset === '7d') from = new Date(now - 6 * 86_400_000);
  else if (preset === '30d') from = new Date(now - 29 * 86_400_000);
  else if (preset === '90d') from = new Date(now - 89 * 86_400_000);
  else if (preset === 'ytd') from = new Date(now.getFullYear(), 0, 1);
  else from = new Date(now - 29 * 86_400_000);
  return { from: startOfDay(from).toISOString(), to };
}

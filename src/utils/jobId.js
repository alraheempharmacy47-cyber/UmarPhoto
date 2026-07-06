/**
 * Builds a human-friendly job ID in the shape UE-YYYYMMDD-0001.
 * The numeric suffix is the daily sequence number returned by the
 * `next_job_sequence` Postgres function (see supabase/schema.sql),
 * which guarantees uniqueness even under concurrent uploads.
 *
 * @param {number} sequence - daily sequence number from the database
 * @param {Date} [date] - defaults to now
 * @returns {string} e.g. "UE-20260706-0001"
 */
export function formatJobId(sequence, date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const seq = String(sequence).padStart(4, '0');
  return `UE-${y}${m}${d}-${seq}`;
}

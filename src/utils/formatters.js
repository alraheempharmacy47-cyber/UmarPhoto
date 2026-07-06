/** Converts a byte count into a human-readable string, e.g. "4.2 MB". */
export function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Formats an ISO date string into a readable local date + time. */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/** Returns a "3h left" / "Expired" style countdown label from an expiry ISO string. */
export function formatCountdown(expiryIso) {
  const diffMs = new Date(expiryIso).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const hours = Math.floor(diffMs / 3_600_000);
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

/** Formats upload/transfer speed remaining time from bytes/sec + bytes remaining. */
export function formatEta(bytesRemaining, bytesPerSecond) {
  if (!bytesPerSecond || bytesPerSecond <= 0) return 'Calculating…';
  const seconds = Math.round(bytesRemaining / bytesPerSecond);
  if (seconds < 60) return `${seconds}s remaining`;
  const minutes = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${minutes}m ${rem}s remaining`;
}

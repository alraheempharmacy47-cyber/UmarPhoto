import { useEffect, useState, useCallback } from 'react';
import StatCard from '../components/admin/StatCard.jsx';
import TrendChart from '../components/admin/TrendChart.jsx';
import DateRangePicker from '../components/admin/DateRangePicker.jsx';
import {
  fetchDashboardSummary,
  fetchUploadTrend,
  fetchPrintJobTrend,
  fetchPrintJobTotal,
  getPresetRange,
} from '../services/analyticsService.js';
import { formatBytes } from '../utils/formatters.js';

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [uploadTrend, setUploadTrend] = useState([]);
  const [uploadGranularity, setUploadGranularity] = useState('day');

  const [printPreset, setPrintPreset] = useState('30d');
  const [customRange, setCustomRange] = useState({ from: '', to: '' });
  const [printGranularity, setPrintGranularity] = useState('day');
  const [printTrend, setPrintTrend] = useState([]);
  const [printTotal, setPrintTotal] = useState(0);
  const [loadingPrint, setLoadingPrint] = useState(false);

  useEffect(() => {
    fetchDashboardSummary().then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    fetchUploadTrend(uploadGranularity, uploadGranularity === 'month' ? 180 : uploadGranularity === 'week' ? 90 : 30)
      .then(setUploadTrend)
      .catch(() => {});
  }, [uploadGranularity]);

  const loadPrintStats = useCallback(async () => {
    setLoadingPrint(true);
    try {
      let from, to;
      if (printPreset === 'custom') {
        if (!customRange.from || !customRange.to) return;
        from = new Date(customRange.from).toISOString();
        to = new Date(customRange.to + 'T23:59:59').toISOString();
      } else {
        ({ from, to } = getPresetRange(printPreset));
      }
      const [trend, total] = await Promise.all([
        fetchPrintJobTrend(printGranularity, from, to),
        fetchPrintJobTotal(from, to),
      ]);
      setPrintTrend(trend);
      setPrintTotal(total);
    } catch {
      // Keep last-known values on error rather than clearing the chart.
    } finally {
      setLoadingPrint(false);
    }
  }, [printPreset, customRange, printGranularity]);

  useEffect(() => {
    loadPrintStats();
  }, [loadPrintStats]);

  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Dashboard</h1>
      <p style={{ marginBottom: 28 }}>An overview of today's activity and print job performance.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard label="Today's uploads" value={summary?.todayUploads ?? '—'} icon="📥" />
        <StatCard label="Pending" value={summary?.pending ?? '—'} icon="⏳" tone="warning" />
        <StatCard label="Printed" value={summary?.printed ?? '—'} icon="🖨️" tone="success" />
        <StatCard label="Expired" value={summary?.expired ?? '—'} icon="⌛" tone="danger" />
        <StatCard label="Deleted" value={summary?.deleted ?? '—'} icon="🗑️" tone="danger" />
        <StatCard label="Storage used" value={summary ? formatBytes(summary.storageBytes) : '—'} icon="💾" />
      </div>

      {/* --- Print job performance: the headline ask — daily/weekly/monthly/custom range --- */}
      <section className="glass-card" style={{ padding: 26, marginBottom: 28 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, marginBottom: 18 }}>
          <div>
            <span className="eyebrow">Print jobs completed</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 34, fontWeight: 700 }}>{printTotal}</span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {loadingPrint ? 'updating…' : 'in selected range'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {['day', 'week', 'month'].map((g) => (
              <button
                key={g}
                onClick={() => setPrintGranularity(g)}
                className={printGranularity === g ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
              >
                {g === 'day' ? 'Daily' : g === 'week' ? 'Weekly' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>

        <DateRangePicker
          preset={printPreset}
          onPresetChange={setPrintPreset}
          customFrom={customRange.from}
          customTo={customRange.to}
          onCustomChange={setCustomRange}
        />

        <div style={{ marginTop: 20 }}>
          <TrendChart data={printTrend} />
        </div>
      </section>

      {/* --- General upload volume --- */}
      <section className="glass-card" style={{ padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <span className="eyebrow">Upload volume</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {['day', 'week', 'month'].map((g) => (
              <button
                key={g}
                onClick={() => setUploadGranularity(g)}
                className={uploadGranularity === g ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
              >
                {g === 'day' ? 'Daily' : g === 'week' ? 'Weekly' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>
        <TrendChart data={uploadTrend} />
      </section>
    </div>
  );
}

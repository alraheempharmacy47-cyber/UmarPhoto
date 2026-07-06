const FEATURES = [
  {
    icon: '⚡',
    title: 'No app, no signup',
    desc: 'Open the site, choose your files, and submit. There is nothing to install and no account to create.',
  },
  {
    icon: '🔒',
    title: 'Private by design',
    desc: 'Only our staff can open what you send. No one — including you — can browse or re-download it afterward.',
  },
  {
    icon: '⏱️',
    title: 'Auto-deleted in 24 hours',
    desc: 'Every file and its record are permanently removed exactly one day after upload. No manual cleanup, no exceptions.',
  },
  {
    icon: '🧾',
    title: 'A job ID for every order',
    desc: 'Each submission gets a unique ID like UE-20260706-0001 so you can reference it if you call or visit the shop.',
  },
  {
    icon: '📎',
    title: 'Multiple files at once',
    desc: 'Drag in PDFs, images, Word documents, or a ZIP — up to 100 MB per file — and send them together.',
  },
  {
    icon: '📶',
    title: 'Works on any device',
    desc: 'Built mobile-first for the phone in your hand, and just as comfortable on a shop desktop.',
  },
];

export default function Features() {
  return (
    <section className="container" style={{ padding: '64px 0' }} id="features">
      <div style={{ textAlign: 'center', maxWidth: 560, marginInline: 'auto', marginBottom: 44 }}>
        <span className="eyebrow">Why customers use this counter</span>
        <h2 style={{ fontSize: 32, marginTop: 12 }}>Built for the five minutes before you need a printout</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
        {FEATURES.map((f) => (
          <div key={f.title} className="glass-card" style={{ padding: 26 }}>
            <div style={{ fontSize: 26, marginBottom: 14 }} aria-hidden="true">{f.icon}</div>
            <h3 style={{ fontSize: 17, marginBottom: 8 }}>{f.title}</h3>
            <p style={{ fontSize: 14 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

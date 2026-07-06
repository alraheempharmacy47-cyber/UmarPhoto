const STEPS = [
  { n: '01', title: 'Choose your files', desc: 'Drag and drop, or tap to browse — PDF, JPG, PNG, WEBP, DOC, DOCX, or ZIP.' },
  { n: '02', title: 'Submit — that\u2019s it', desc: 'No form, no account. One tap sends your files straight to our counter.' },
  { n: '03', title: 'Get your job ID', desc: 'A confirmation screen shows your unique job ID and upload time.' },
  { n: '04', title: 'Visit or call the shop', desc: 'We print it, and everything is wiped from our system 24 hours later.' },
];

export default function HowItWorks() {
  return (
    <section className="container" style={{ padding: '48px 0 72px' }}>
      <div style={{ textAlign: 'center', maxWidth: 560, marginInline: 'auto', marginBottom: 44 }}>
        <span className="eyebrow">The process</span>
        <h2 style={{ fontSize: 32, marginTop: 12 }}>Four steps, in order — nothing else to remember</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 0, position: 'relative' }}>
        {STEPS.map((step, i) => (
          <div key={step.n} style={{ padding: '0 20px', borderLeft: i !== 0 ? '1px dashed var(--surface-border)' : 'none' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--color-accent)', fontWeight: 700, marginBottom: 10 }}>
              {step.n}
            </div>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>{step.title}</h3>
            <p style={{ fontSize: 14 }}>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

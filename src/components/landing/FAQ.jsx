import { useState } from 'react';
import { FILE_TTL_HOURS, MAX_FILE_SIZE_BYTES } from '../../config/constants.js';

const FAQS = [
  {
    q: 'Can I see or re-download the files I upload?',
    a: 'No. Once submitted, files can only be opened by our staff for printing. This keeps your documents from sitting somewhere either of us could forget about.',
  },
  {
    q: 'What happens after 24 hours?',
    a: 'Your file and every record of it are permanently deleted automatically. There is no manual step involved and no way to recover it afterward, so keep your own copy if you need one later.',
  },
  {
    q: 'What file types and sizes are supported?',
    a: `PDF, JPG, PNG, WEBP, DOC, DOCX, and ZIP, up to ${(MAX_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0)} MB per file. You can upload several files in one submission.`,
  },
  {
    q: 'Do I need to create an account?',
    a: 'No sign-up is required to upload. Just fill in your name and phone number so we can reach you if there is a question about your order.',
  },
  {
    q: 'How do I know my upload worked?',
    a: 'You will land on a confirmation page with a job ID (e.g. UE-20260706-0001) and the exact upload time. Use that ID if you call or visit the counter.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="container" style={{ padding: '48px 0 72px', maxWidth: 760 }} id="faq">
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <span className="eyebrow">Questions</span>
        <h2 style={{ fontSize: 32, marginTop: 12 }}>Frequently asked</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {FAQS.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={item.q} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <button
                onClick={() => setOpenIndex(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '18px 22px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: 15,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                {item.q}
                <span aria-hidden="true" style={{ transform: isOpen ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s', color: 'var(--color-accent)', fontSize: 20 }}>+</span>
              </button>
              {isOpen && (
                <p style={{ padding: '0 22px 20px', fontSize: 14 }}>{item.a}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

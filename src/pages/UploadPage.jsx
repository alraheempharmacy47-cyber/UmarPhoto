import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Dropzone from '../components/upload/Dropzone.jsx';
import FilePreviewCard from '../components/upload/FilePreviewCard.jsx';
import { validateFile } from '../utils/fileValidation.js';
import { uploadFile, reserveJobId, fetchCategories } from '../services/uploadService.js';
import { CATEGORIES_FALLBACK } from '../config/constants.js';

let uid = 0;

export default function UploadPage() {
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');
  const [remarks, setRemarks] = useState('');
  const [categories, setCategories] = useState(CATEGORIES_FALLBACK);
  const [queue, setQueue] = useState([]); // { id, file, status, progress, error, controller }
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const controllersRef = useRef({});

  useEffect(() => {
    fetchCategories()
      .then((rows) => rows.length && setCategories(rows.map((r) => r.name)))
      .catch(() => {}); // fall back to the static list silently
  }, []);

  function handleFilesSelected(accepted, rejected) {
    const validatedNew = accepted.map((file) => {
      const result = validateFile(file);
      return {
        id: `f${uid++}`,
        file,
        status: result.valid ? 'queued' : 'error',
        progress: 0,
        error: result.valid ? null : result.reason,
      };
    });

    const rejectedMapped = rejected.map(({ file, errors }) => ({
      id: `f${uid++}`,
      file,
      status: 'error',
      progress: 0,
      error: errors?.[0]?.message || 'File rejected.',
    }));

    setQueue((q) => [...q, ...validatedNew, ...rejectedMapped]);
  }

  function updateItem(id, patch) {
    setQueue((q) => q.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function removeItem(id) {
    setQueue((q) => q.filter((item) => item.id !== id));
  }

  function cancelItem(id) {
    controllersRef.current[id]?.abort();
  }

  async function uploadOne(item, jobId) {
    const controller = new AbortController();
    controllersRef.current[item.id] = controller;
    updateItem(item.id, { status: 'uploading', progress: 0, error: null });

    try {
      await uploadFile(
        item.file,
        { customerName, phone, category, remarks, jobId },
        (percent) => updateItem(item.id, { progress: percent }),
        controller.signal
      );
      updateItem(item.id, { status: 'done', progress: 100 });
    } catch (err) {
      if (err.name === 'AbortError') {
        updateItem(item.id, { status: 'cancelled' });
      } else {
        updateItem(item.id, { status: 'error', error: err.message || 'Upload failed. Please retry.' });
      }
    }
  }

  function retryItem(item) {
    if (!currentJobId.current) return;
    uploadOne(item, currentJobId.current);
  }

  const currentJobId = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !phone.trim() || !category) {
      setFormError('Please fill in your name, phone number, and category.');
      return;
    }
    if (queue.length === 0) {
      setFormError('Please choose at least one file to upload.');
      return;
    }
    const filesToSend = queue.filter((i) => ['queued', 'cancelled'].includes(i.status));
    if (filesToSend.length === 0) {
      setFormError('All files have already been uploaded or have errors. Remove invalid files to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const jobId = await reserveJobId();
      currentJobId.current = jobId;
      await Promise.all(filesToSend.map((item) => uploadOne(item, jobId)));
      navigate(`/success/${jobId}`);
    } catch (err) {
      setFormError(err.message || 'Something went wrong reserving your job ID. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="container" style={{ padding: '48px 0 80px', maxWidth: 720 }}>
        <span className="eyebrow">Upload</span>
        <h1 style={{ fontSize: 30, marginTop: 10, marginBottom: 8 }}>Send your files for printing</h1>
        <p style={{ marginBottom: 32 }}>Fill in your details and drop your files below. You'll get a job ID once everything uploads.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Full name" required>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required style={inputStyle} placeholder="Ali Khan" />
              </Field>
              <Field label="Phone number" required>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} required type="tel" style={inputStyle} placeholder="03xx-xxxxxxx" />
              </Field>
            </div>

            <Field label="Category" required>
              <select value={category} onChange={(e) => setCategory(e.target.value)} required style={inputStyle}>
                <option value="" disabled>Select what you need</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>

            <Field label="Remarks (optional)">
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="e.g. Double-sided, 3 copies" />
            </Field>
          </div>

          <Dropzone onFilesSelected={handleFilesSelected} disabled={submitting} />

          {queue.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
              {queue.map((item) => (
                <FilePreviewCard
                  key={item.id}
                  item={item}
                  onCancel={() => cancelItem(item.id)}
                  onRetry={() => retryItem(item)}
                  onRemove={() => removeItem(item.id)}
                />
              ))}
            </div>
          )}

          {formError && (
            <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 14, marginTop: 16 }}>{formError}</p>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 24 }}>
            {submitting ? 'Uploading…' : 'Submit files'}
          </button>
        </form>
      </main>
      <Footer />
    </>
  );
}

function Field({ label, required, children }) {
  return (
    <label style={{ display: 'block', marginTop: 16 }}>
      <span style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'block' }}>
        {label} {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: 12,
  border: '1px solid var(--surface-border)',
  background: 'var(--surface-card-solid)',
  color: 'var(--text-primary)',
  fontSize: 14,
  fontFamily: 'inherit',
};

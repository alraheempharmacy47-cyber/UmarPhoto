import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Dropzone from '../components/upload/Dropzone.jsx';
import FilePreviewCard from '../components/upload/FilePreviewCard.jsx';
import { validateFile } from '../utils/fileValidation.js';
import { uploadFile, reserveJobId } from '../services/uploadService.js';

let uid = 0;

export default function UploadPage() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]); // { id, file, status, progress, error }
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const controllersRef = useRef({});
  const currentJobId = useRef(null);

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
        { jobId },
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

  async function handleSubmit() {
    setFormError('');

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
        <p style={{ marginBottom: 32 }}>Drop your files below and submit — no form to fill in, no account needed.</p>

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

        <button type="button" onClick={handleSubmit} className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 24 }}>
          {submitting ? 'Uploading…' : 'Submit files'}
        </button>
      </main>
      <Footer />
    </>
  );
}

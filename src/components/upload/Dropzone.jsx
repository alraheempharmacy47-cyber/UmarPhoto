import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { ALLOWED_TYPES, MAX_FILE_SIZE_BYTES, MAX_FILES_PER_UPLOAD } from '../../config/constants.js';

/**
 * Drag-and-drop + click-to-browse file picker.
 * Validation of type/size happens again downstream in fileValidation.js,
 * this just constrains what the OS file picker shows and gives instant
 * feedback for obviously-wrong drops.
 */
export default function Dropzone({ onFilesSelected, disabled }) {
  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      onFilesSelected(acceptedFiles, rejectedFiles);
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
    maxSize: MAX_FILE_SIZE_BYTES,
    maxFiles: MAX_FILES_PER_UPLOAD,
    accept: Object.fromEntries(Object.keys(ALLOWED_TYPES).map((mime) => [mime, []])),
  });

  return (
    <div
      {...getRootProps()}
      style={{
        border: `2px dashed ${isDragActive ? 'var(--color-accent)' : 'var(--surface-border)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '48px 24px',
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: isDragActive ? 'rgba(37, 99, 235, 0.06)' : 'var(--surface-card)',
        transition: 'all 0.2s var(--ease-out)',
      }}
    >
      <input {...getInputProps()} aria-label="Choose files to upload" />
      <div style={{ fontSize: 34, marginBottom: 10 }} aria-hidden="true">📎</div>
      <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 16 }}>
        {isDragActive ? 'Drop your files here' : 'Drag files here, or click to browse'}
      </p>
      <p style={{ fontSize: 13, marginTop: 6 }}>
        PDF, JPG, PNG, WEBP, DOC, DOCX, ZIP — up to 100 MB each, {MAX_FILES_PER_UPLOAD} files max
      </p>
    </div>
  );
}

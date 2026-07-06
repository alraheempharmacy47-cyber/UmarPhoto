import { useEffect, useState } from 'react';
import { fetchAllCategories, upsertCategory, deleteCategory } from '../services/adminService.js';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setCategories(await fetchAllCategories());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    await upsertCategory({ name: newName.trim(), is_active: true, sort_order: categories.length });
    setNewName('');
    load();
  }

  async function toggleActive(cat) {
    await upsertCategory({ ...cat, is_active: !cat.is_active });
    load();
  }

  async function handleDelete(id) {
    await deleteCategory(id);
    load();
  }

  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Categories</h1>
      <p style={{ marginBottom: 24 }}>Manage the print-job categories customers choose from during upload.</p>

      <form onSubmit={handleAdd} className="glass-card" style={{ padding: 18, display: 'flex', gap: 10, marginBottom: 20 }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="e.g. Spiral Binding"
          style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: '1px solid var(--surface-border)', background: 'var(--surface-card-solid)', fontSize: 14 }}
        />
        <button className="btn btn-primary btn-sm">Add category</button>
      </form>

      <div className="glass-card" style={{ padding: 8 }}>
        {loading && <p style={{ padding: 16, color: 'var(--text-muted)' }}>Loading…</p>}
        {!loading && categories.map((cat) => (
          <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: '1px solid var(--surface-border)' }}>
            <span style={{ fontWeight: 600, fontSize: 14, opacity: cat.is_active ? 1 : 0.5 }}>{cat.name}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(cat)}>{cat.is_active ? 'Deactivate' : 'Activate'}</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cat.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

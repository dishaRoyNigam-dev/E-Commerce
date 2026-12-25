import { useState } from 'react';
import { useCategories, useCreateCategory, useDeleteCategory } from '../../features/categories/hooks';
import { useToast } from '../../components/Toast';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import { IconPlus, IconTrash } from '../../components/Icons';

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();
  const createM = useCreateCategory();
  const deleteM = useDeleteCategory();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createM.mutateAsync(form);
      toast.push('Category created', 'success');
      setForm({ name: '', description: '' });
      setModalOpen(false);
    } catch (err) {
      toast.push(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await deleteM.mutateAsync(id);
      toast.push('Category deleted', 'success');
    } catch (err) {
      toast.push(err.response?.data?.message || 'Failed', 'error');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
          <p className="text-slate-500 text-sm mt-1">Organize your products</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><IconPlus className="w-4 h-4" /> Add Category</Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr className="text-left text-slate-500">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={3} className="px-5 py-10 text-center text-slate-400">Loading...</td></tr>}
            {categories.map((c) => (
              <tr key={c._id} className="border-b last:border-0">
                <td className="px-5 py-3 font-medium text-slate-800">{c.name}</td>
                <td className="px-5 py-3 text-slate-600">{c.description || '—'}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => handleDelete(c._id)} className="p-1.5 text-slate-600 hover:text-red-600">
                    <IconTrash className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Category">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createM.isPending}>{createM.isPending ? 'Creating...' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
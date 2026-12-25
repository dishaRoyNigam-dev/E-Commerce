import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateProduct, useUpdateProduct, useProduct } from '../../features/products/hooks';
import { useCategories } from '../../features/categories/hooks';
import { useToast } from '../../components/Toast';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { IconArrowLeft } from '../../components/Icons';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const { data: categories = [] } = useCategories();
  const { data: existing } = useProduct(id);

  if (isEdit && !existing) {
    return <div className="p-8 text-sm text-slate-500">Loading product...</div>;
  }

  return <ProductForm id={id} existing={existing} categories={categories} />;
}

function ProductForm({ id, existing, categories }) {
  const isEdit = !!id;
  const navigate = useNavigate();
  const toast = useToast();
  const createM = useCreateProduct();
  const updateM = useUpdateProduct();

  const [form, setForm] = useState(() => ({
    name: existing?.name || '',
    description: existing?.description || '',
    price: existing?.price || '',
    compareAtPrice: existing?.compareAtPrice || '',
    categoryId: existing?.categoryId?._id || existing?.categoryId || '',
    stock: existing?.stock || '',
    status: existing?.status || 'active',
  }));
  const [files, setFiles] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== undefined && v !== null) fd.append(k, v);
    });
    files.forEach((f) => fd.append('images', f));

    try {
      if (isEdit) {
        await updateM.mutateAsync({ id, formData: fd });
        toast.push('Product updated', 'success');
      } else {
        await createM.mutateAsync(fd);
        toast.push('Product created', 'success');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.push(err.response?.data?.message || 'Failed', 'error');
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <button onClick={() => navigate('/admin/products')} className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-indigo-600 mb-4">
        <IconArrowLeft className="w-4 h-4" /> Back to products
      </button>

      <h1 className="text-2xl font-bold text-slate-800 mb-6">{isEdit ? 'Edit Product' : 'New Product'}</h1>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <Input label="Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
          <textarea
            required minLength={10} rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Price (₹) *" type="number" required min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Input label="Compare At Price (₹)" type="number" min="0" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
            <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Stock *" type="number" required min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Images (max 5, 5MB each)</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files))} className="text-sm" />
          {isEdit && existing?.images?.length > 0 && (
            <div className="mt-2 flex gap-2 flex-wrap">
              {existing.images.map((img, i) => (
                <div key={i} className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="secondary" type="button" onClick={() => navigate('/admin/products')}>Cancel</Button>
          <Button type="submit" disabled={createM.isPending || updateM.isPending}>
            {createM.isPending || updateM.isPending ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </div>
  );
}
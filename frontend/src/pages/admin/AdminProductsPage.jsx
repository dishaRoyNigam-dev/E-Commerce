import { Link } from 'react-router-dom';
import { useProducts, useDeleteProduct } from '../../features/products/hooks';
import { useToast } from '../../components/Toast';
import Button from '../../components/Button';
import { IconEdit, IconPlus, IconTrash } from '../../components/Icons';

export default function AdminProductsPage() {
  const { data, isLoading } = useProducts({ page: 1, limit: 50, status: 'active' });
  const deleteM = useDeleteProduct();
  const toast = useToast();
  const products = data?.data || [];

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteM.mutateAsync(id);
      toast.push('Product deleted', 'success');
    } catch (err) {
      toast.push(err.response?.data?.message || 'Failed', 'error');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your catalog</p>
        </div>
        <Link to="/admin/products/new">
          <Button><IconPlus className="w-4 h-4" /> Add Product</Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr className="text-left text-slate-500">
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium text-right">Price</th>
              <th className="px-5 py-3 font-medium text-right">Stock</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-400">Loading...</td></tr>}
            {!isLoading && products.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-400">No products yet</td></tr>
            )}
            {products.map((p) => (
              <tr key={p._id} className="border-b last:border-0">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                      {p.images?.[0]?.url && <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-400">₹{p.price.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-600">{p.categoryId?.name || '—'}</td>
                <td className="px-5 py-3 text-right text-slate-600">₹{p.price.toLocaleString('en-IN')}</td>
                <td className="px-5 py-3 text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-5 py-3 text-right whitespace-nowrap">
                  <Link to={`/admin/products/${p._id}/edit`} className="inline-block p-1.5 text-slate-600 hover:text-indigo-600">
                    <IconEdit className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleDelete(p._id)} className="inline-block p-1.5 text-slate-600 hover:text-red-600">
                    <IconTrash className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
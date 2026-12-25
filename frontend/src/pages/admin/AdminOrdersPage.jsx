import { useState } from 'react';
import { useAllOrders, useUpdateOrderStatus } from '../../features/orders/hooks';
import { useToast } from '../../components/Toast';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};
const payColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-slate-100 text-slate-700',
};

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, isLoading } = useAllOrders({ page, limit: 20, ...(status && { status }) });
  const updateM = useUpdateOrderStatus();
  const toast = useToast();

  const orders = data?.data || [];
  const pagination = data?.pagination;

  const handleUpdate = async (id, newStatus) => {
    try {
      await updateM.mutateAsync({ id, status: newStatus });
      toast.push(`Order ${newStatus}`, 'success');
    } catch (err) {
      toast.push(err.response?.data?.message || 'Failed', 'error');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Orders</h1>

      <div className="mb-4">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr className="text-left text-slate-500">
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Items</th>
              <th className="px-5 py-3 font-medium text-right">Total</th>
              <th className="px-5 py-3 font-medium">Payment</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Update</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">Loading...</td></tr>}
            {!isLoading && orders.length === 0 && <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No orders</td></tr>}
            {orders.map((o) => (
              <tr key={o._id} className="border-b last:border-0">
                <td className="px-5 py-3">
                  <p className="font-medium text-slate-800">#{o._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleDateString('en-IN')}</p>
                </td>
                <td className="px-5 py-3">
                  <p className="text-slate-800">{o.userId?.name || '—'}</p>
                  <p className="text-xs text-slate-400">{o.userId?.email}</p>
                </td>
                <td className="px-5 py-3 text-slate-600">{o.items.reduce((s, i) => s + i.qty, 0)} items</td>
                <td className="px-5 py-3 text-right font-medium text-slate-800">₹{o.total.toLocaleString('en-IN')}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${payColors[o.paymentStatus]}`}>{o.paymentStatus}</span>
                </td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[o.status]}`}>{o.status}</span>
                </td>
                <td className="px-5 py-3">
                  <select
                    value={o.status}
                    onChange={(e) => handleUpdate(o._id, e.target.value)}
                    className="px-2 py-1 border border-slate-300 rounded text-xs"
                    disabled={['delivered', 'cancelled'].includes(o.status)}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {pagination && pagination.totalPages > 1 && (
          <div className="px-5 py-3 border-t flex items-center justify-between text-sm">
            <p className="text-slate-500">Page {pagination.page} of {pagination.totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 border rounded disabled:opacity-50">Prev</button>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 border rounded disabled:opacity-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
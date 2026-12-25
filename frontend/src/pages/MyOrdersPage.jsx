import { useMyOrders } from '../features/orders/hooks';
import { Link } from 'react-router-dom';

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

export default function MyOrdersPage() {
  const { data: orders = [], isLoading } = useMyOrders();

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Orders</h1>

      {isLoading ? (
        <div className="text-center py-10 text-slate-400">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-slate-500 mb-4">No orders yet</p>
          <Link to="/" className="text-indigo-600 font-medium hover:underline">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o._id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div>
                  <p className="text-xs text-slate-500">Order #{o._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[o.status]}`}>{o.status}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${payColors[o.paymentStatus]}`}>{o.paymentStatus}</span>
                </div>
              </div>
              <div className="space-y-2">
                {o.items.map((it, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                      {it.image && <img src={it.image} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">{it.name}</p>
                      <p className="text-xs text-slate-500">₹{it.price.toLocaleString('en-IN')} × {it.qty}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t flex justify-between items-center">
                <span className="text-sm text-slate-600">Total</span>
                <span className="font-bold text-slate-900">₹{o.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
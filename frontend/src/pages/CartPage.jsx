import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateQty, removeFromCart, clearCart } from '../features/cart/cartSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Button from '../components/Button';
import { IconTrash } from '../components/Icons';

export default function CartPage() {
  const items = useSelector((s) => s.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = subtotal;

 const handleCheckout = () => {
  if (!user) {
    toast.push('Please login to continue', 'info');
    return navigate('/login');
  }
  navigate('/checkout');
};

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Your cart is empty</h1>
        <Link to="/">
          <Button>Continue shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="bg-white border border-slate-200 rounded-xl p-4 flex gap-4">
              <Link to={`/products/${item.productId}`} className="w-20 h-20 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.productId}`} className="font-medium text-slate-800 hover:text-indigo-600 line-clamp-2">
                  {item.name}
                </Link>
                <p className="text-sm text-slate-500 mt-1">₹{item.price.toLocaleString('en-IN')}</p>
                <div className="mt-2 flex items-center gap-2">
                  <select
                    value={item.qty}
                    onChange={(e) => dispatch(updateQty({ productId: item.productId, qty: Number(e.target.value) }))}
                    className="px-2 py-1 border border-slate-200 rounded text-sm"
                  >
                    {Array.from({ length: Math.min(item.stock, 10) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => dispatch(removeFromCart(item.productId))}
                    className="text-slate-400 hover:text-red-600 p-1"
                  >
                    <IconTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-semibold text-slate-800">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
              </div>
            </div>
          ))}
          <button
            onClick={() => dispatch(clearCart())}
            className="text-sm text-slate-500 hover:text-red-600"
          >
            Clear cart
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 h-fit sticky top-24">
          <h2 className="font-semibold text-slate-800 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="border-t pt-2 mt-2 flex justify-between font-bold text-slate-900">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <Button onClick={handleCheckout} className="w-full mt-4">
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart } from '../features/cart/cartSlice';
import { useCreateOrder } from '../features/orders/hooks';
import { createRazorpayOrderApi, verifyPaymentApi } from '../api/paymentApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Input from '../components/Input';
import Button from '../components/Button';

export default function CheckoutPage() {
  const items = useSelector((s) => s.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const createOrderM = useCreateOrder();

  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [processing, setProcessing] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = subtotal;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Cart is empty</h1>
        <Button onClick={() => navigate('/')}>Continue shopping</Button>
      </div>
    );
  }

  const handlePay = async (e) => {
    e.preventDefault();
    if (!window.Razorpay) {
      toast.push('Razorpay SDK not loaded', 'error');
      return;
    }
    setProcessing(true);
    try {
      // 1. Create order in DB
      const orderResponse = await createOrderM.mutateAsync({
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        shippingAddress: address,
      });

      console.log('📦 Full orderResponse:', orderResponse);

      // ✅ Extract order — handle both shapes
      const order =
        orderResponse?.data?.data ||   // axios response: { data: { success, data: order } }
        orderResponse?.data ||         // if backend unwrapped
        orderResponse;                 // fallback

      console.log('📦 Extracted order:', order);
      console.log('📦 Order ID:', order?._id);

      if (!order?._id) {
        throw new Error(
          'Order creation failed — no order ID. Response: ' +
            JSON.stringify(orderResponse)
        );
      }

      // 2. Create Razorpay order
      const { data: rzpResponse } = await createRazorpayOrderApi(order._id);
      const rzp = rzpResponse.data;
      console.log('💳 Razorpay order:', rzp);

      // 3. Open Razorpay checkout
      const options = {
        key: rzp.keyId,
        amount: rzp.amount,
        currency: rzp.currency,
        name: 'ShopHub',
        description: `Order #${order._id.slice(-6)}`,
        order_id: rzp.razorpayOrderId,
        handler: async (response) => {
          console.log('✅ Razorpay callback:', response);
          try {
            await verifyPaymentApi({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            dispatch(clearCart());
            toast.push('Payment successful! 🎉', 'success');
            navigate('/orders');
          } catch (err) {
            console.error('❌ Verify failed:', err);
            toast.push(
              err.response?.data?.message || 'Payment verification failed',
              'error'
            );
          }
        },
        modal: {
          ondismiss: () => {
            toast.push('Payment cancelled', 'info');
            setProcessing(false);
          },
        },
        prefill: {
          name: address.name,
          email: user?.email,
          contact: address.phone,
        },
        theme: { color: '#4f46e5' },
      };

      const rzpInstance = new window.Razorpay(options);
      rzpInstance.open();
    } catch (err) {
      console.error('❌ Checkout error:', err);
      toast.push(
        err.response?.data?.message || err.message || 'Checkout failed',
        'error'
      );
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Checkout</h1>

      <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-slate-800">Shipping Address</h2>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name *"
              required
              value={address.name}
              onChange={(e) => setAddress({ ...address, name: e.target.value })}
            />
            <Input
              label="Phone *"
              required
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
            />
          </div>
          <Input
            label="Address Line *"
            required
            value={address.line1}
            onChange={(e) => setAddress({ ...address, line1: e.target.value })}
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="City *"
              required
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
            />
            <Input
              label="State *"
              required
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
            />
            <Input
              label="Pincode *"
              required
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 h-fit sticky top-24">
          <h2 className="font-semibold text-slate-800 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm max-h-60 overflow-y-auto mb-4">
            {items.map((i) => (
              <div key={i.productId} className="flex justify-between">
                <span className="text-slate-600">
                  {i.name} × {i.qty}
                </span>
                <span className="text-slate-800">
                  ₹{(i.price * i.qty).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 text-base pt-2 border-t">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <Button type="submit" disabled={processing} className="w-full mt-4">
            {processing ? 'Processing...' : `Pay ₹${total.toLocaleString('en-IN')}`}
          </Button>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Powered by Razorpay (test mode)
          </p>
        </div>
      </form>
    </div>
  );
}
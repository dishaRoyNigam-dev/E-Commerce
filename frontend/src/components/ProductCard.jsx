import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../features/cart/cartSlice';
import { useToast } from './Toast';

export default function ProductCard({ product, variant = 'rich' }) {
  const dispatch = useDispatch();
  const toast = useToast();

  const price = Number(product.price || 0);
  const compareAt = Number(product.compareAtPrice || 0);
  const hasDiscount = compareAt > price;
  const discountPct = hasDiscount ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  const b2g1Price = Math.round(price * 0.66);
  const sizes = product.sizes || ['XXS', 'XS', 'S', 'M', 'L', 'XL'];

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.push('Out of stock', 'error');
      return;
    }
    dispatch(addToCart({ product }));
    toast.push(`${product.name} added to bag`, 'success');
  };

  return (
    <div className="group flex flex-col bg-white">
      <Link to={`/products/${product._id}`} className="block relative aspect-[3/4] bg-neutral-100 overflow-hidden">
        {product.images?.[0]?.url ? (
          <img
            src={product.images[0].url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs">
            No Image
          </div>
        )}

        {/* Quick Add hover bar */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={product.stock <= 0}
          className="absolute inset-x-3 bottom-3 py-2 bg-white/95 backdrop-blur-sm text-neutral-900 text-[11px] font-semibold uppercase tracking-wider opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-neutral-900 hover:text-white shadow-sm cursor-pointer disabled:opacity-50"
        >
          {product.stock > 0 ? '+ Quick Add' : 'Sold Out'}
        </button>
      </Link>

      <div className="pt-2.5 flex flex-col flex-1">
        <Link
          to={`/products/${product._id}`}
          className="text-[13px] leading-snug text-neutral-800 hover:text-black line-clamp-2 font-normal"
        >
          {product.name}
        </Link>

        {variant === 'rich' && discountPct > 0 && (
          <div className="mt-1.5">
            <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
              {discountPct}% Price Drop ↓
            </span>
          </div>
        )}

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[13px] font-semibold text-neutral-900">
            ₹ {price.toLocaleString('en-IN')}
          </span>
          {hasDiscount && (
            <span className="text-[12px] text-neutral-400 line-through">
              ₹ {compareAt.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {variant === 'rich' && (
          <>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-neutral-500 font-medium tracking-wide">
              {sizes.map((sz) => (
                <span key={sz}>{sz}</span>
              ))}
            </div>

            <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
              Get at ₹{b2g1Price.toLocaleString('en-IN')} <span className="font-normal text-neutral-600">with B2G1</span>
            </p>

            <div className="mt-1.5">
              <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-900 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                <span>⚡</span> Next Day Delivery
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

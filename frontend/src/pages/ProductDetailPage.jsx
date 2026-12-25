import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useProduct } from '../features/products/hooks';
import { addToCart } from '../features/cart/cartSlice';
import { useToast } from '../components/Toast';
import Button from '../components/Button';
import { IconArrowLeft, IconCart, IconStar } from '../components/Icons';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();
  const { data: product, isLoading } = useProduct(id);

  if (isLoading) return <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-400">Loading...</div>;
  if (!product) return <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500">Product not found</div>;

  const handleAdd = () => {
    if (product.stock <= 0) return toast.push('Out of stock', 'error');
    dispatch(addToCart({ product }));
    toast.push('Added to cart', 'success');
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return toast.push('Out of stock', 'error');
    dispatch(addToCart({ product }));
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-indigo-600 mb-4">
        <IconArrowLeft className="w-4 h-4" /> Back to products
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
        <div>
          <div className="aspect-square bg-slate-100 rounded-xl overflow-hidden">
            {product.images?.[0]?.url ? (
              <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">No image</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {product.images.map((img, i) => (
                <div key={i} className="aspect-square bg-slate-100 rounded-lg overflow-hidden">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-xs text-indigo-600 font-medium uppercase tracking-wide">
            {product.categoryId?.name}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{product.name}</h1>

          <div className="mt-2 flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <IconStar
                  key={n}
                  className="w-4 h-4 text-yellow-500"
                  filled={n <= Math.round(product.ratingsAvg || 0)}
                />
              ))}
            </div>
            <span className="text-sm text-slate-600">
              {product.ratingsAvg?.toFixed?.(1) || 0} ({product.ratingsCount || 0} reviews)
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-base text-slate-400 line-through">
                ₹{product.compareAtPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
            {product.description}
          </p>

          <div className="mt-4 text-sm">
            {product.stock > 0 ? (
              <span className="text-green-600 font-medium">In stock ({product.stock} available)</span>
            ) : (
              <span className="text-red-600 font-medium">Out of stock</span>
            )}
          </div>

          <div className="mt-6 flex gap-3">
            <Button onClick={handleAdd} disabled={product.stock <= 0} className="flex-1">
              <IconCart className="w-4 h-4" /> Add to Cart
            </Button>
            <Button variant="secondary" onClick={handleBuyNow} disabled={product.stock <= 0} className="flex-1">
              Buy Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}


import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useProduct } from '../features/products/hooks';
import { CATALOG_PRODUCTS } from '../data/fashionCatalog';
import { addToCart } from '../features/cart/cartSlice';
import { useToast } from '../components/Toast';
import { IconArrowLeft, IconStar } from '../components/Icons';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const isCatalogId = id?.startsWith('cat-');
  const catalogProduct = CATALOG_PRODUCTS.find((p) => p._id === id);
  const { data: apiProduct, isLoading } = useProduct(isCatalogId ? null : id);

  const product = catalogProduct || apiProduct;
  const sizes = product?.sizes || ['XXS', 'XS', 'S', 'M', 'L', 'XL'];
  const [selectedSize, setSelectedSize] = useState(sizes[0]);

  if (!isCatalogId && isLoading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-16 text-center text-neutral-400">
        Loading style details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-20 text-center">
        <p className="text-neutral-600 font-medium">Style not found.</p>
        <Link to="/collections" className="inline-block mt-4 px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider">
          Browse Collection
        </Link>
      </div>
    );
  }

  const price = Number(product.price || 0);
  const compareAt = Number(product.compareAtPrice || 0);
  const hasDiscount = compareAt > price;
  const discountPct = hasDiscount ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  const b2g1Price = Math.round(price * 0.66);

  const related = CATALOG_PRODUCTS.filter((p) => p._id !== product._id).slice(0, 4);

  const handleAdd = () => {
    if (product.stock <= 0) return toast.push('Out of stock', 'error');
    dispatch(addToCart({ product: { ...product, name: `${product.name} (${selectedSize})` } }));
    toast.push('Added to your bag', 'success');
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return toast.push('Out of stock', 'error');
    dispatch(addToCart({ product: { ...product, name: `${product.name} (${selectedSize})` } }));
    navigate('/cart');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8">
      <Link
        to="/collections"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-600 hover:text-black mb-6"
      >
        <IconArrowLeft className="w-4 h-4" /> Back to collection
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image Gallery */}
        <div>
          <div className="aspect-[3/4] bg-neutral-100 overflow-hidden">
            {product.images?.[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-neutral-400">
                No image
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {product.images.map((img, i) => (
                <div key={i} className="aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col pt-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
            {product.categoryId?.name || 'OYELA Collection'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-950 mt-1.5 leading-snug">
            {product.name}
          </h1>

          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <IconStar
                  key={n}
                  className="w-4 h-4 text-amber-500"
                  filled={n <= Math.round(product.ratingsAvg || 4.8)}
                />
              ))}
            </div>
            <span className="text-xs text-neutral-500">
              {product.ratingsAvg?.toFixed?.(1) || '4.8'} ({product.ratingsCount || 42} reviews)
            </span>
          </div>

          {discountPct > 0 && (
            <div className="mt-4">
              <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded">
                {discountPct}% Price Drop ↓
              </span>
            </div>
          )}

          <div className="mt-2.5 flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-bold text-neutral-950">
              ₹ {price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <span className="text-base text-neutral-400 line-through">
                ₹ {compareAt.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <p className="mt-1.5 text-xs text-emerald-700 font-semibold">
            Get at ₹{b2g1Price.toLocaleString('en-IN')} <span className="font-normal text-neutral-600">with Buy 2 Get 1 Free</span>
          </p>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                Select Size
              </span>
              <span className="text-xs text-neutral-500">True to size</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-[46px] px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedSize === sz
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-900'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery & Stock Callout */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-900 text-xs font-semibold px-3 py-1 rounded-full">
              ⚡ Next Day Delivery on Prepaid Orders by 6 PM
            </span>
            {product.stock > 0 ? (
              <span className="text-xs text-emerald-700 font-medium">
                In Stock ({product.stock} left)
              </span>
            ) : (
              <span className="text-xs text-red-600 font-medium">Out of Stock</span>
            )}
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="flex-1 py-3.5 bg-neutral-900 hover:bg-black disabled:bg-neutral-300 text-white text-xs font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer"
            >
              Add to Bag
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="flex-1 py-3.5 border border-neutral-900 text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 text-xs font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer"
            >
              Buy Now
            </button>
          </div>

          {/* Description */}
          <div className="mt-8 border-t border-neutral-200 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-2">
              Product Details
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* You May Also Like */}
      <section className="mt-16 border-t border-neutral-200 pt-10">
        <h2 className="text-center text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-neutral-950 mb-7">
          YOU MAY ALSO LIKE
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {related.map((item) => (
            <ProductCard key={item._id} product={item} variant="rich" />
          ))}
        </div>
      </section>
    </div>
  );
}

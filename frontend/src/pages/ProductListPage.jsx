import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useProducts } from '../features/products/hooks';
import { useCategories } from '../features/categories/hooks';
import { addToCart } from '../features/cart/cartSlice';
import { useToast } from '../components/Toast';
import Button from '../components/Button';
import { IconCart, IconStar } from '../components/Icons';

export default function ProductListPage() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const toast = useToast();

  const [page, setPage] = useState(1);
  const debouncedSearch = searchParams.get('search') || '';
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');

  // Go back to page 1 when the search changes
  const [lastSearch, setLastSearch] = useState(debouncedSearch);
  if (lastSearch !== debouncedSearch) {
    setLastSearch(debouncedSearch);
    setPage(1);
  }

  const params = {
    page,
    limit: 12,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(category && { category }),
    sort,
  };

  const { data, isLoading } = useProducts(params);
  const { data: categories = [] } = useCategories();

  const products = data?.data || [];
  const pagination = data?.pagination;

  const handleAdd = (product) => {
    if (product.stock <= 0) return toast.push('Out of stock', 'error');
    dispatch(addToCart({ product }));
    toast.push('Added to cart', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {!debouncedSearch && (
        <section className="mb-6 rounded-2xl bg-indigo-800 text-white px-6 py-10 sm:px-10">
          <h1 className="text-3xl sm:text-4xl font-bold">Find what you need at ShopHub</h1>
          <p className="mt-3 max-w-xl text-indigo-100">Browse by category, sort by price or rating, and check out with Razorpay (test mode).</p>
        </section>
      )}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar filters */}
        <aside className="w-full md:w-56 shrink-0 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-800 mb-3 text-sm">Categories</h3>
            <div className="space-y-1">
              <button
                onClick={() => {
                  setCategory('');
                  setPage(1);
                }}
                className={`w-full text-left px-2 py-1.5 rounded text-sm ${
                  !category ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  onClick={() => {
                    setCategory(c._id);
                    setPage(1);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-sm ${
                    category === c._id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-800 mb-2 text-sm">Sort</h3>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full px-2 py-2 border border-slate-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="name_asc">Name A → Z</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              {debouncedSearch ? `Results for "${debouncedSearch}"` : 'All products'}
            </h2>
            {debouncedSearch && (
              <Link to="/" className="text-sm font-medium text-indigo-600">Clear search</Link>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" aria-label="Loading products">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-slate-200 motion-safe:animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-xl border p-12 text-center text-slate-500">
              No products found
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} onAdd={handleAdd} />
              ))}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span className="text-sm text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, onAdd }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden group flex flex-col">
      <Link to={`/products/${product._id}`}>
        <div className="aspect-square bg-slate-100 overflow-hidden">
          {product.images?.[0]?.url ? (
            <img
              src={product.images[0].url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
              No image
            </div>
          )}
        </div>
      </Link>
      <div className="p-3 flex-1 flex flex-col">
        <Link to={`/products/${product._id}`} className="text-sm font-medium text-slate-800 line-clamp-2 hover:text-indigo-600">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <IconStar className="w-3 h-3 text-yellow-500" filled={product.ratingsCount > 0} />
          <span>{product.ratingsAvg?.toFixed?.(1) || 0}</span>
          <span>({product.ratingsCount || 0})</span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-base font-bold text-slate-900">₹{product.price.toLocaleString('en-IN')}</span>
          {product.compareAtPrice > product.price && (
            <span className="text-xs text-slate-400 line-through">
              ₹{product.compareAtPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
        <div className="mt-auto pt-3">
          <button
            onClick={() => onAdd(product)}
            disabled={product.stock <= 0}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors"
          >
            <IconCart className="w-4 h-4" />
            {product.stock > 0 ? 'Add to cart' : 'Out of stock'}
          </button>
        </div>
      </div>
    </div>
  );
}
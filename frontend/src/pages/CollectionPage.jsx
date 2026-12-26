import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CATALOG_PRODUCTS, ARCH_CATEGORIES } from '../data/fashionCatalog';
import { useProducts } from '../features/products/hooks';
import ProductCard from '../components/ProductCard';

const FILTER_TABS = [
  { label: 'All Styles', slug: '' },
  { label: 'Jewellery', slug: 'jewellery' },
  { label: 'Heels', slug: 'heels' },
  { label: 'Shoes', slug: 'shoes' },
  { label: 'Skirts', slug: 'skirts' },
  { label: 'Short Dresses', slug: 'short-dresses' },
  { label: 'Shirts', slug: 'shirts' },
  { label: 'Topwear', slug: 'topwear' },
  { label: 'Coord Sets', slug: 'coord-sets' },
  { label: 'Jackets', slug: 'jackets' },
  { label: 'Sweatshirts', slug: 'sweatshirts' },
  { label: 'Bottoms', slug: 'bottoms' },
  { label: 'Ethnic', slug: 'ethnic' },
];

const PAGE_SIZE = 50;

function getPageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) pages.push(p);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export default function CollectionPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeSlug = slug || '';
  const searchQuery = (searchParams.get('search') || '').trim();
  const maxPriceParam = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : null;

  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(maxPriceParam);
  const [page, setPage] = useState(1);

  // Reset page when category or search changes
  const [lastFilterKey, setLastFilterKey] = useState(`${activeSlug}|${searchQuery}|${maxPriceParam}`);
  const currentFilterKey = `${activeSlug}|${searchQuery}|${maxPriceParam}`;
  if (lastFilterKey !== currentFilterKey) {
    setLastFilterKey(currentFilterKey);
    setMaxPrice(maxPriceParam);
    setPage(1);
  }

  const { data: apiData } = useProducts({
    limit: 50,
    ...(searchQuery && { search: searchQuery }),
  });
  const apiProducts = apiData?.data || [];

  const filteredProducts = useMemo(() => {
    const merged = apiProducts.length > 0 ? [...apiProducts, ...CATALOG_PRODUCTS] : CATALOG_PRODUCTS;

    const seen = new Set();
    const unique = merged.filter((item) => {
      const key = item.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    let list = unique.filter((p) => {
      const pCatSlug =
        p.categorySlug ||
        p.categoryId?.slug ||
        (p.categoryId?.name ? p.categoryId.name.toLowerCase().replace(/\s+/g, '-') : '');

      if (activeSlug && activeSlug !== 'buy-2-get-1' && activeSlug !== 'new-in') {
        if (pCatSlug !== activeSlug) return false;
      }

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.categoryId?.name || '').toLowerCase().includes(q);
        if (!matches) return false;
      }

      if (maxPrice && Number(p.price) > maxPrice) return false;

      return true;
    });

    if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list = [...list].sort((a, b) => (b.ratingsAvg || 0) - (a.ratingsAvg || 0));

    return list;
  }, [apiProducts, activeSlug, searchQuery, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const currentMeta = ARCH_CATEGORIES.find((c) => c.slug === activeSlug);
  const pageTitle = searchQuery
    ? `Search: "${searchQuery}"`
    : currentMeta?.name || (activeSlug ? activeSlug.replace(/-/g, ' ') : 'All Collections');

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1340px] mx-auto px-4 sm:px-8 py-8">
      {/* Breadcrumb & Header */}
      <div className="mb-6">
        <div className="text-xs text-neutral-500 mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <span className="capitalize text-neutral-800 font-medium">{pageTitle}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-neutral-950">
              {pageTitle}
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Showing {visibleProducts.length} of {filteredProducts.length} styles • Buy 2 Get 1 Free on selected items
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={maxPrice || ''}
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : null;
                setMaxPrice(val);
                setPage(1);
                if (val) searchParams.set('maxPrice', String(val));
                else searchParams.delete('maxPrice');
                setSearchParams(searchParams);
              }}
              className="px-3 py-2 border border-neutral-300 text-xs font-medium bg-white focus:outline-none focus:border-neutral-900"
            >
              <option value="">All Prices</option>
              <option value="599">Steal Deal: Under ₹599</option>
              <option value="999">Steal Deal: Under ₹999</option>
              <option value="1499">Under ₹1,499</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-neutral-300 text-xs font-medium bg-white focus:outline-none focus:border-neutral-900"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        {FILTER_TABS.map((tab) => {
          const isActive = activeSlug === tab.slug;
          const target = tab.slug ? `/collections/${tab.slug}` : '/collections';
          return (
            <Link
              key={tab.label}
              to={target}
              className={`shrink-0 px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                isActive
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="py-20 text-center border border-neutral-200 bg-neutral-50">
          <p className="text-neutral-600 font-medium">No styles match your current filters.</p>
          <Link
            to="/collections"
            className="inline-block mt-4 px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider"
          >
            View All Styles
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} variant="rich" />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                className="px-4 py-2 border border-neutral-300 text-xs font-semibold uppercase tracking-wider disabled:opacity-40 hover:border-neutral-900 cursor-pointer"
              >
                Previous
              </button>
              {getPageWindow(safePage, totalPages).map((item, idx) =>
                item === '...' ? (
                  <span key={`dots-${idx}`} className="px-2 text-xs text-neutral-400">
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handlePageChange(item)}
                    className={`w-9 h-9 text-xs font-bold border transition-colors cursor-pointer ${
                      item === safePage
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                className="px-4 py-2 border border-neutral-300 text-xs font-semibold uppercase tracking-wider disabled:opacity-40 hover:border-neutral-900 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

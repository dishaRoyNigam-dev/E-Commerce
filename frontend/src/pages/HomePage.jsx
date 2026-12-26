import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HERO_SLIDES,
  ARCH_CATEGORIES,
  STEAL_DEALS,
  TOP_CATEGORIES,
  CATALOG_PRODUCTS,
} from '../data/fashionCatalog';
import { useProducts } from '../features/products/hooks';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const bestSellerRef = useRef(null);

  // Fetch live backend products if available, fall back gracefully to curated catalog
  const { data: apiData } = useProducts({ limit: 16, sort: 'newest' });
  const apiProducts = apiData?.data || [];
  const allProducts = apiProducts.length > 0 ? [...apiProducts, ...CATALOG_PRODUCTS] : CATALOG_PRODUCTS;

  const bestSellers = CATALOG_PRODUCTS.filter((p) => p.isBestSeller);
  const picksForYou = allProducts.filter((p) => p.isPickForYou !== false).slice(0, 8);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];

  const scrollBestSellers = (dir) => {
    if (!bestSellerRef.current) return;
    bestSellerRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div className="bg-white">
      {/* 1. Full-Bleed Editorial Hero Carousel */}
      <section className="relative w-full h-[460px] sm:h-[560px] lg:h-[640px] overflow-hidden bg-neutral-900">
        <Link to={currentSlide.to} className="block w-full h-full relative">
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full h-full object-cover object-center transition-all duration-700"
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${currentSlide.overlay}`} />

          <div className="absolute inset-0 max-w-[1440px] mx-auto px-8 sm:px-16 flex flex-col justify-center">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <h1 className="font-editorial text-5xl sm:text-7xl lg:text-[96px] font-normal tracking-tight text-white leading-none drop-shadow-sm">
                {currentSlide.title}
              </h1>
              <p className="text-white/95 text-lg sm:text-2xl lg:text-[26px] font-light tracking-wide max-w-sm md:text-right">
                {currentSlide.subtitle}{' '}
                <strong className="font-semibold">{currentSlide.emphasis}</strong>
              </p>
            </div>
            <div className="mt-6">
              <span className="inline-block border border-white/80 text-white text-xs font-semibold uppercase tracking-[0.18em] px-5 py-2.5 hover:bg-white hover:text-neutral-900 transition-colors">
                {currentSlide.cta}
              </span>
            </div>
          </div>
        </Link>

        {/* Left / Right Hero Controls */}
        <button
          type="button"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          ›
        </button>

        {/* Slide Dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? 'w-7 bg-white' : 'w-2 bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Arch Category Grid (12 items with Scalloped UPTO 80% OFF Badge) */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-8 pt-10 pb-6">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-4 gap-y-6 sm:gap-x-7 sm:gap-y-8">
          {ARCH_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/collections/${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative w-full max-w-[130px] aspect-[4/4.4]">
                {/* Scalloped Burgundy Offer Badge */}
                <div className="absolute -top-2 -left-2 z-10 w-10 h-10 rounded-full bg-[#6d1323] text-white flex flex-col items-center justify-center leading-none shadow-md border-2 border-dashed border-[#8f2136]">
                  <span className="text-[6px] uppercase tracking-wider opacity-90">UPTO</span>
                  <span className="text-[10px] font-extrabold">{cat.badge.replace('UPTO ', '').replace(' OFF', '')}</span>
                  <span className="text-[6px] uppercase tracking-wider opacity-90">OFF</span>
                </div>

                {/* Arch Frame */}
                <div className="w-full h-full rounded-t-full rounded-b-lg border border-rose-200/80 bg-neutral-50 overflow-hidden shadow-xs group-hover:shadow-md transition-shadow">
                  {cat.isPromoText ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#faf7f7] px-2">
                      {cat.promoLines.map((line) => (
                        <span
                          key={line}
                          className="text-sm sm:text-base font-extrabold tracking-tight text-[#6d1323] leading-tight"
                        >
                          {line}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>
              </div>

              <span className="mt-2.5 text-xs sm:text-[13px] font-medium text-neutral-800 group-hover:text-black">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. STEAL DEALS (3-Column Burgundy Satin Cards) */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-10">
        <h2 className="text-center text-2xl sm:text-[28px] font-extrabold tracking-wide uppercase text-neutral-950 mb-7">
          STEAL DEALS
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {STEAL_DEALS.map((deal) => (
            <Link
              key={deal.titleTop + deal.price}
              to={deal.to}
              className="steal-deal-bg rounded-xl aspect-[1.05/1] flex flex-col items-center justify-center text-center text-white p-6 shadow-md hover:scale-[1.02] transition-transform"
            >
              <span className="text-xl sm:text-2xl font-extrabold tracking-wide uppercase leading-tight drop-shadow">
                {deal.titleTop}
              </span>
              <span className="text-xl sm:text-2xl font-extrabold tracking-wide uppercase leading-tight mt-0.5 drop-shadow">
                {deal.titleMid}
              </span>
              <span className="text-5xl sm:text-6xl font-black tracking-tight mt-2 drop-shadow-md">
                {deal.price}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. BEST SELLERS Horizontal Carousel */}
      <section className="max-w-[1340px] mx-auto px-4 sm:px-8 py-8">
        <div className="relative flex items-center justify-center mb-6">
          <h2 className="text-center text-2xl sm:text-[28px] font-extrabold tracking-wide uppercase text-neutral-950">
            BEST SELLERS
          </h2>
          <div className="hidden sm:flex items-center gap-2 absolute right-0">
            <button
              type="button"
              onClick={() => scrollBestSellers(-1)}
              aria-label="Scroll left"
              className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollBestSellers(1)}
              aria-label="Scroll right"
              className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
            >
              ›
            </button>
          </div>
        </div>

        <div
          ref={bestSellerRef}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x"
        >
          {bestSellers.map((product) => (
            <div
              key={product._id}
              className="w-[46%] sm:w-[31%] md:w-[23.5%] lg:w-[19%] shrink-0 snap-start"
            >
              <ProductCard product={product} variant="compact" />
            </div>
          ))}
        </div>
      </section>

      {/* 5. TOP CATEGORIES Stacked Horizontal Bars */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-8 py-10">
        <h2 className="text-center text-2xl sm:text-[28px] font-extrabold tracking-wide uppercase text-[#14142b] mb-7">
          TOP CATEGORIES
        </h2>
        <div className="space-y-2.5">
          {TOP_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/collections/${cat.slug}`}
              className="flex items-center justify-between bg-[#fafafa] hover:bg-neutral-100 border border-neutral-100 rounded-md px-3 py-2.5 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-md overflow-hidden bg-neutral-200 shrink-0">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <span className="text-xs sm:text-sm font-bold tracking-[0.06em] uppercase text-[#14142b]">
                  {cat.name}
                </span>
              </div>
              <span className="text-neutral-500 group-hover:text-neutral-900 group-hover:translate-x-0.5 transition-all pr-2 text-lg">
                ›
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. OUR PICKS FOR YOU (4-Column Rich Product Grid) */}
      <section className="max-w-[1340px] mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col items-center mb-7">
          <h2 className="text-center text-2xl sm:text-[28px] font-extrabold tracking-wide uppercase text-neutral-950">
            OUR PICKS FOR YOU
          </h2>
          <Link
            to="/collections"
            className="mt-2 text-xs font-semibold uppercase tracking-widest text-neutral-600 hover:text-black underline underline-offset-4"
          >
            View All Collection →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-5">
          {picksForYou.map((product) => (
            <ProductCard key={product._id} product={product} variant="rich" />
          ))}
        </div>
      </section>
    </div>
  );
}

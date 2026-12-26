import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Editorial Header */}
      <section className="relative h-64 sm:h-80 bg-neutral-900 overflow-hidden flex items-center justify-center text-center px-6">
        <img
          src="https://images.unsplash.com/photo-1483985988635-f77933119e71?auto=format&fit=crop&w=1600&q=80"
          alt="About OYELA"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80 mb-2">
            Our Story
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-white font-normal">
            Curated with love, for you.
          </h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-14 space-y-10">
        <div className="space-y-4 text-neutral-700 leading-relaxed">
          <h2 className="text-xl font-extrabold uppercase tracking-wide text-neutral-950">
            Elevated Everyday Fashion
          </h2>
          <p>
            OYELA was founded with a singular vision: to make runway-inspired silhouettes, sculptural jewellery, statement heels, and tailored wardrobe staples accessible without compromising on fabric, fit, or finish.
          </p>
          <p>
            Every drop is thoughtfully curated in small batches—from pinstripe flared-sleeve shirts and satin midi skirts to anti-tarnish 18k gold-plated jewellery and cushioned evening heels.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-neutral-200 py-8">
          <div>
            <p className="text-2xl font-extrabold text-neutral-950">Next Day</p>
            <p className="text-xs text-neutral-500 mt-1">Dispatch on all prepaid orders placed by 6 PM</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-neutral-950">B2G1</p>
            <p className="text-xs text-neutral-500 mt-1">Buy 2 Get 1 Free across signature collections</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-neutral-950">7-Day</p>
            <p className="text-xs text-neutral-500 mt-1">Hassle-free exchanges & size swaps</p>
          </div>
        </div>

        <div className="text-center pt-2">
          <Link
            to="/collections"
            className="inline-block px-8 py-3.5 bg-neutral-900 text-white text-xs font-bold uppercase tracking-[0.15em] hover:bg-black transition-colors"
          >
            Explore the Collection
          </Link>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { IconSearch, IconUser, IconLogout, IconMenu, IconClose } from '../components/Icons';
import { FEATURED_PRESS } from '../data/fashionCatalog';

const DRAWER_CATEGORIES = [
  { label: 'Buy 2 Get 1 Free', to: '/collections/buy-2-get-1', highlight: true },
  { label: 'New In', to: '/collections' },
  { label: 'Jewellery', to: '/collections/jewellery' },
  { label: 'Heels', to: '/collections/heels' },
  { label: 'Shoes', to: '/collections/shoes' },
  { label: 'Skirts', to: '/collections/skirts' },
  { label: 'Short Dresses', to: '/collections/short-dresses' },
  { label: 'Shirts', to: '/collections/shirts' },
  { label: 'Topwear', to: '/collections/topwear' },
  { label: 'Coord Sets', to: '/collections/coord-sets' },
  { label: 'Jackets', to: '/collections/jackets' },
  { label: 'Sweatshirts', to: '/collections/sweatshirts' },
  { label: 'Trousers & Bottoms', to: '/collections/bottoms' },
  { label: 'Ethnic', to: '/collections/ethnic' },
];

export default function StorefrontLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const cartCount = useSelector((s) => s.cart.items.reduce((sum, i) => sum + i.qty, 0));

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [showB2g1Pill, setShowB2g1Pill] = useState(true);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/collections?search=${encodeURIComponent(search.trim())}`);
      setSearchOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate('/');
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.push('Please enter a valid email address', 'error');
      return;
    }
    toast.push('Subscribed! Welcome to OYELA.', 'success');
    setEmail('');
  };

  const b2g1Count = Math.min(cartCount, 3);

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      {/* Top Announcement Bar */}
      <div className="bg-[#b91c1c] text-white text-[11px] sm:text-xs font-medium py-2 px-4 text-center tracking-wide">
        <span className="inline-flex items-center gap-1.5">
          <span className="text-amber-300">⚡</span>
          <span>
            Prepaid Orders by <strong className="font-bold">6 PM</strong> — Next Day Delivery
          </span>
          <span className="text-amber-300">⚡</span>
        </span>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-neutral-100 sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          {/* Left: Hamburger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 text-neutral-800 hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
            >
              <IconMenu className="w-5 h-5" />
            </button>
            <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold uppercase tracking-wider text-neutral-600 ml-2">
              <Link to="/collections/jewellery" className="hover:text-black transition-colors">Jewellery</Link>
              <Link to="/collections/heels" className="hover:text-black transition-colors">Heels</Link>
              <Link to="/collections/shoes" className="hover:text-black transition-colors">Shoes</Link>
              <Link to="/collections/skirts" className="hover:text-black transition-colors">Skirts</Link>
              <Link to="/collections/short-dresses" className="hover:text-black transition-colors">Short Dresses</Link>
            </nav>
          </div>

          {/* Center: Condensed Brand Wordmark */}
          <Link
            to="/"
            className="font-brand text-2xl sm:text-[26px] font-bold tracking-[0.14em] text-neutral-900 select-none"
          >
            OYELA
          </Link>

          {/* Right: Search, Account, Bag */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
            >
              <IconSearch className="w-[19px] h-[19px]" />
            </button>

            {user ? (
              <div className="flex items-center gap-1">
                <Link
                  to="/orders"
                  title={`My Orders (${user.name})`}
                  className="p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors flex items-center gap-1"
                >
                  <IconUser className="w-[19px] h-[19px]" />
                  <span className="hidden md:inline text-xs font-medium">{user.name.split(' ')[0]}</span>
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="hidden sm:inline-block text-[11px] font-semibold px-2 py-1 bg-neutral-900 text-white rounded"
                  >
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
                >
                  <IconLogout className="w-[18px] h-[18px]" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                title="Login / Account"
                className="relative p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <IconUser className="w-[19px] h-[19px]" />
                <span className="absolute bottom-1.5 right-1 text-[9px] leading-none">⚡</span>
              </Link>
            )}

            <Link
              to="/cart"
              aria-label="Shopping Bag"
              className="relative p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors"
            >
              <svg
                className="w-[19px] h-[19px]"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.65}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 7h12l1 13H5L6 7z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 7V5a3 3 0 0 1 6 0v2"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#b91c1c] text-white text-[10px] font-bold rounded-full min-w-[17px] h-[17px] px-1 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-neutral-100 bg-white px-4 py-3">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex items-center gap-2">
              <div className="relative flex-1">
                <IconSearch className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for jewellery, heels, shoes, skirts, short dresses..."
                  className="w-full pl-10 pr-4 py-2.5 border border-neutral-300 rounded-none text-sm focus:outline-none focus:border-neutral-900"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-black cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                <IconClose className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
              <span className="font-brand text-xl font-bold tracking-[0.14em]">OYELA</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 text-neutral-500 hover:text-black cursor-pointer"
              >
                <IconClose className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 px-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-3">
                Shop Categories
              </p>
              <nav className="space-y-1">
                {DRAWER_CATEGORIES.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between py-2.5 text-sm border-b border-neutral-50 transition-colors ${
                      item.highlight
                        ? 'text-[#b91c1c] font-bold'
                        : 'text-neutral-800 hover:text-black font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-neutral-400 text-xs">›</span>
                  </Link>
                ))}
              </nav>

              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mt-6 mb-3">
                Pages & Support
              </p>
              <nav className="space-y-1 text-sm text-neutral-600">
                <Link to="/about" onClick={() => setDrawerOpen(false)} className="block py-2 hover:text-black">
                  About Us
                </Link>
                <Link to="/contact" onClick={() => setDrawerOpen(false)} className="block py-2 hover:text-black">
                  Contact Us
                </Link>
                <Link to="/orders" onClick={() => setDrawerOpen(false)} className="block py-2 hover:text-black">
                  Track Orders
                </Link>
                <Link to="/policies/refund" onClick={() => setDrawerOpen(false)} className="block py-2 hover:text-black">
                  Refund Policy
                </Link>
              </nav>
            </div>

            <div className="p-5 border-t border-neutral-100 bg-neutral-50">
              {user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-neutral-900">{user.name}</p>
                    <p className="text-[11px] text-neutral-500">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs font-semibold text-[#b91c1c] hover:underline cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="block w-full text-center py-2.5 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-black"
                >
                  Login / Register
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Page Body */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Floating 0/3 B2G1 Pill */}
      {showB2g1Pill && (
        <div className="fixed bottom-6 right-5 z-30">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowB2g1Pill(false)}
              aria-label="Dismiss B2G1 indicator"
              className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-white text-neutral-700 shadow text-[10px] flex items-center justify-center border border-neutral-200 cursor-pointer"
            >
              ×
            </button>
            <Link
              to="/collections/buy-2-get-1"
              className="w-14 h-14 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white shadow-lg border-2 border-white/80 flex flex-col items-center justify-center transition-transform hover:scale-105"
            >
              <span className="text-xs font-extrabold leading-none">{b2g1Count}/3</span>
              <span className="text-[9px] font-semibold tracking-wider mt-0.5">B2G1</span>
            </Link>
          </div>
        </div>
      )}

      {/* FEATURED IN + Dark Charcoal Footer (Matches Screenshot 7) */}
      <footer className="bg-[#3b3b3b] text-neutral-200 mt-12">
        {/* Featured In Press Strip */}
        <div className="border-b border-white/10 py-10 px-4">
          <div className="max-w-[1280px] mx-auto">
            <h3 className="text-center text-white text-sm sm:text-base font-bold tracking-[0.14em] uppercase mb-7">
              FEATURED IN
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 max-w-5xl mx-auto">
              {FEATURED_PRESS.map((item) => (
                <div
                  key={item.name}
                  className="bg-white h-24 sm:h-28 flex items-center justify-center px-4 shadow-sm"
                >
                  {item.accent ? (
                    <span className={`text-xl ${item.style}`}>
                      Inc<span className={item.accentColor}>{item.accent}</span>
                    </span>
                  ) : (
                    <span className={item.style}>{item.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Columns */}
        <div className="max-w-[1280px] mx-auto px-6 sm:px-10 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {/* Column 1: SHOP BY CATEGORY */}
          <div>
            <h4 className="text-white text-xs font-bold tracking-[0.12em] uppercase mb-4">
              SHOP BY CATEGORY
            </h4>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[13px] text-neutral-300">
              <li><Link to="/collections/topwear" className="hover:text-white transition-colors">Topwear</Link></li>
              <li><Link to="/collections/jewellery" className="hover:text-white transition-colors">Jewellery</Link></li>
              <li><Link to="/collections/bottoms" className="hover:text-white transition-colors">Trousers</Link></li>
              <li><Link to="/collections/heels" className="hover:text-white transition-colors">Heels</Link></li>
              <li><Link to="/collections/coord-sets" className="hover:text-white transition-colors">Coord Sets</Link></li>
              <li><Link to="/collections/shoes" className="hover:text-white transition-colors">Shoes</Link></li>
              <li><Link to="/collections/short-dresses" className="hover:text-white transition-colors">Short Dresses</Link></li>
              <li><Link to="/collections/shirts" className="hover:text-white transition-colors">Shirts</Link></li>
              <li><Link to="/collections/skirts" className="hover:text-white transition-colors">Skirts</Link></li>
              <li><Link to="/collections/jackets" className="hover:text-white transition-colors">Jackets</Link></li>
            </ul>
          </div>

          {/* Column 2: QUICK LINKS */}
          <div>
            <h4 className="text-white text-xs font-bold tracking-[0.12em] uppercase mb-4">
              QUICK LINKS
            </h4>
            <ul className="space-y-2.5 text-[13px] text-neutral-300">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/policies/refund" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link to="/policies/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/policies/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact us</Link></li>
            </ul>
          </div>

          {/* Column 3: FOLLOW US & Newsletter */}
          <div>
            <h4 className="text-white text-xs font-bold tracking-[0.12em] uppercase mb-4">
              FOLLOW US
            </h4>
            <div className="flex items-center gap-3 mb-6">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-neutral-900 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13v-1.5c0-.28.22-.5.5-.5z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-neutral-900 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Pinterest"
                className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-neutral-900 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.18-5.01 1.18-5.01s-.3-.6-.3-1.49c0-1.4.81-2.44 1.82-2.44.86 0 1.27.64 1.27 1.41 0 .86-.55 2.15-.83 3.34-.24 1 .5 1.81 1.48 1.81 1.78 0 3.14-1.88 3.14-4.59 0-2.4-1.72-4.08-4.18-4.08-2.85 0-4.52 2.14-4.52 4.35 0 .86.33 1.78.75 2.28.08.1.09.19.07.29-.08.31-.25 1-.28 1.14-.04.18-.15.22-.34.13-1.26-.59-2.05-2.43-2.05-3.91 0-3.18 2.31-6.1 6.66-6.1 3.5 0 6.22 2.49 6.22 5.82 0 3.47-2.19 6.27-5.23 6.27-1.02 0-1.98-.53-2.31-1.16l-.63 2.39c-.23.88-.84 1.98-1.25 2.65.94.29 1.94.45 2.98.45 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                </svg>
              </a>
            </div>

            <p className="text-sm text-neutral-200 mb-3">Subscribe to our emails</p>
            <form onSubmit={handleSubscribe} className="flex bg-white border border-white max-w-sm">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="flex-1 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="px-4 text-neutral-800 hover:text-black text-lg cursor-pointer"
              >
                →
              </button>
            </form>
          </div>
        </div>

        {/* Copyright Bottom Bar */}
        <div className="border-t border-white/10">
          <div className="max-w-[1280px] mx-auto px-6 sm:px-10 py-5 text-xs text-neutral-300">
            © 2026 OYELA. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

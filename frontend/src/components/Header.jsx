import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { BRAND, NAV_LINKS, PRODUCTS, productSlug, quoteLink } from '../data/mock';

const linkCls = 'relative px-2.5 py-2 text-sm font-medium text-gray-700 hover:text-green-700 transition-colors group whitespace-nowrap';
const Underline = () => (
  <span className="absolute left-2.5 right-2.5 -bottom-0.5 h-0.5 bg-gradient-to-r from-green-500 to-pink-500 scale-x-0 group-hover:scale-x-100 origin-left transition-transform" />
);

/** "Products" in the top menu: opens a small list with a page for every product. */
const ProductsMenu = () => {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  return (
    <div
      ref={box}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <Link to="/products" className={`${linkCls} inline-flex items-center gap-1`} aria-haspopup="true" aria-expanded={open} data-testid="nav-products">
        Products <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        <Underline />
      </Link>
      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-10" data-testid="nav-products-menu">
          <div className="w-64 rounded-2xl bg-white shadow-xl ring-1 ring-black/5 p-2">
            {PRODUCTS.map((p) => (
              <Link key={p.slug || p.name} to={`/products/${productSlug(p)}`} data-testid={`nav-product-${p.slug}`}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-green-50 hover:text-green-700">
                {p.name}
              </Link>
            ))}
            <Link to="/products" className="mt-1 block px-3 py-2.5 rounded-xl text-sm font-semibold text-green-700 hover:bg-green-50 border-t border-gray-100">
              All products
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const close = () => setMobileOpen(false);
  const mobileLink = 'px-3 py-2 rounded-md text-gray-700 hover:bg-green-50 hover:text-green-700 font-medium';

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      {/* Top strip */}
      <div className="hidden md:block bg-gradient-to-r from-green-700 via-green-600 to-pink-600 text-white text-xs">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Delhi (HQ)</span>
            <a href={`mailto:${BRAND.email}`} className="inline-flex items-center gap-1.5 hover:underline"><Mail className="w-3.5 h-3.5" /> {BRAND.email}</a>
          </div>
          <div className="flex items-center gap-4">
            <a href={`tel:${BRAND.phone}`} className="inline-flex items-center gap-1.5 hover:underline"><Phone className="w-3.5 h-3.5" /> {BRAND.phone}</a>
            <a href={`https://wa.me/${BRAND.phoneRaw}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline">Support</a>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className={`transition-all duration-300 ${mobileOpen ? 'bg-white shadow-md' : scrolled ? 'bg-white/95 backdrop-blur-md shadow-md' : 'bg-white/85 backdrop-blur-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-20">
            <a href="/#home" className="flex items-center gap-3">
              <img src={BRAND.logo} alt={BRAND.name} className="w-[76px] h-[76px] sm:w-14 sm:h-14 object-contain" />
              <div className="leading-tight hidden sm:block whitespace-nowrap">
                <div className="font-script text-pink-600 text-lg -mb-1">Simply Original</div>
                <div className="font-display font-bold text-green-800 text-xl">Mr. Coconetto</div>
              </div>
            </a>

            <nav className="hidden xl:flex items-center gap-0.5">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className={linkCls}>
                  {link.label}
                  <Underline />
                </a>
              ))}
              <Link to="/customize" className={linkCls}>Customize<Underline /></Link>
              <ProductsMenu />
              <Link to="/banta-bro" className={linkCls} data-testid="nav-banta">Banta Bro<Underline /></Link>
              <Link to="/cities" className={linkCls}>Cities<Underline /></Link>
              <Link to="/blog" className={linkCls}>Blog<Underline /></Link>
            </nav>

            <div className="flex items-center gap-2">
              <a href={quoteLink()} target="_blank" rel="noreferrer" data-testid="header-quote-btn">
                <Button className="bg-green-600 hover:bg-green-700 text-white rounded-full px-5 shadow-md whitespace-nowrap">Request a Quote</Button>
              </a>
              <button className="xl:hidden p-2 rounded-md text-gray-700" onClick={() => setMobileOpen(!mobileOpen)} aria-label="toggle menu" aria-expanded={mobileOpen} data-testid="menu-toggle">
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="xl:hidden py-4 border-t border-gray-100 mc-mobile-menu" data-testid="mobile-menu">
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a key={link.href} href={link.href} onClick={close} className={mobileLink}>
                    {link.label}
                  </a>
                ))}
                <Link to="/customize" onClick={close} className={mobileLink}>Customize</Link>
                <Link to="/products" onClick={close} className={mobileLink}>Products</Link>
                <div className="ml-3 pl-3 border-l-2 border-green-100 flex flex-col gap-0.5">
                  {PRODUCTS.map((p) => (
                    <Link key={p.slug || p.name} to={`/products/${productSlug(p)}`} onClick={close} data-testid={`menu-product-${p.slug}`}
                      className="px-3 py-1.5 rounded-md text-sm text-gray-600 hover:bg-green-50 hover:text-green-700">
                      {p.name}
                    </Link>
                  ))}
                </div>
                <Link to="/banta-bro" onClick={close} className={mobileLink} data-testid="menu-banta">Banta Bro</Link>
                <Link to="/cities" onClick={close} className={mobileLink}>Cities</Link>
                <Link to="/blog" onClick={close} className={mobileLink}>Blog</Link>
                <a href={`tel:${BRAND.phone}`} className="px-3 py-2 rounded-md text-green-700 font-semibold inline-flex items-center gap-2"><Phone className="w-4 h-4" /> {BRAND.phone}</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

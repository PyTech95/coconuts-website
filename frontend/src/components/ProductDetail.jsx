import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check, MessageCircle, ArrowRight, ChevronRight, Sparkles, Nut, Utensils, FlaskConical, Stamp } from 'lucide-react';
import { Button } from './ui/button';
import Header from './Header';
import Footer from './Footer';
import FloatingButtons from './FloatingButtons';
import { BantaCard } from './BantaTeaser';
import { PRODUCTS, findProduct, productImage, productSlug, quoteLink } from '../data/mock';

const iconMap = { Nut, Utensils, FlaskConical, Stamp };

/** One product's own page: /products/<name-in-small-letters> */
const ProductDetail = () => {
  const { slug } = useParams();
  const product = findProduct(slug);
  const name = product ? product.name : '';

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!name) return undefined;
    const before = document.title;
    document.title = `${name} | Mr. Coconetto`;
    return () => { document.title = before; };
  }, [slug, name]);

  if (!product) {
    return (
      <div className="bg-white">
        <Header />
        <main className="pt-36 pb-24 text-center px-6" data-testid="product-not-found">
          <h1 className="font-display font-bold text-3xl text-gray-900">Product not found</h1>
          <Link to="/products" className="mt-4 inline-block text-green-700 font-semibold">← All products</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const Icon = iconMap[product.icon] || Nut;
  const image = productImage(product);
  const features = (product.features || []).filter(Boolean);
  const points = (product.highlights || []).filter((x) => x && (x.title || x.text));
  const gallery = (product.gallery || []).filter(Boolean);
  const others = PRODUCTS.filter((x) => x !== product);
  const isCoconut = product.slug === 'personalized-coconut';

  return (
    <div className="bg-white" data-testid="product-page">
      <Header />
      <main className="pt-24 md:pt-32">
        {/* ---------- picture, name, price ---------- */}
        <section className="pt-6 pb-12 md:pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <nav className="flex items-center gap-1.5 text-sm text-gray-500" aria-label="Breadcrumb">
              <Link to="/products" className="font-semibold text-green-700 hover:text-green-800" data-testid="product-back">Products</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-700 truncate">{product.name}</span>
            </nav>

            <div className="mt-6 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
              <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-green-50 via-white to-pink-50 border border-green-100 aspect-square flex items-center justify-center">
                {image ? (
                  <img src={image} alt={`${product.name} — Mr. Coconetto`} data-testid="product-image" className="w-full h-full object-contain p-6 sm:p-8" />
                ) : (
                  <div className="flex flex-col items-center text-green-700/70">
                    <Icon className="w-20 h-20" strokeWidth={1.3} />
                    <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-gray-400">Photo coming soon</span>
                  </div>
                )}
              </div>

              <div>
                {product.tagline && <span className="text-pink-600 font-script text-2xl">{product.tagline}</span>}
                <h1 data-testid="product-title" className="font-display font-bold text-4xl md:text-5xl text-gray-900 leading-tight">{product.name}</h1>
                {product.price && (
                  <div className="mt-4" data-testid="product-price">
                    <span className="font-display font-bold text-3xl text-green-700 lining-nums">{product.price}</span>
                    <p className="mt-1 text-sm text-gray-500">Tell us your quantity and design for an exact quote.</p>
                  </div>
                )}
                {product.description && <p className="mt-5 text-lg text-gray-700 leading-relaxed">{product.description}</p>}
                {features.length > 0 && (
                  <ul className="mt-5 space-y-2.5">
                    {features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-gray-800">
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-green-100 text-green-700 flex items-center justify-center shrink-0"><Check className="w-3.5 h-3.5" /></span> {f}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <a href={quoteLink(product.name)} target="_blank" rel="noreferrer" data-testid="product-quote-btn">
                    <Button className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white rounded-full px-7 h-12 text-base font-semibold shadow-md">
                      <MessageCircle className="w-5 h-5 mr-2" /> Get a Quote on WhatsApp
                    </Button>
                  </a>
                  {isCoconut ? (
                    <Link to="/customize" data-testid="product-customize-btn">
                      <Button variant="outline" className="w-full sm:w-auto rounded-full px-7 h-12 text-base border-pink-300 text-pink-700 hover:bg-pink-50">Customize Your Coconut</Button>
                    </Link>
                  ) : (
                    <Link to="/products">
                      <Button variant="outline" className="w-full sm:w-auto rounded-full px-7 h-12 text-base border-green-300 text-green-800 hover:bg-green-50">All Products</Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- more about it ---------- */}
        {(product.details || points.length > 0) && (
          <section className="bg-blush py-12 md:py-16" data-testid="product-details">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="max-w-3xl">
                <span className="text-pink-600 font-script text-2xl">Made yours</span>
                <h2 className="font-display font-bold text-2xl md:text-4xl text-gray-900">About the {product.name}</h2>
                {product.details && <p className="mt-4 text-gray-700 leading-relaxed text-lg">{product.details}</p>}
              </div>
              {points.length > 0 && (
                <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {points.map((pt, i) => (
                    <div key={i} data-testid={`product-point-${i}`} className="rounded-3xl bg-white border border-green-100 p-6 shadow-sm">
                      <span className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center"><Sparkles className="w-5 h-5" /></span>
                      {pt.title && <h3 className="mt-4 font-display font-bold text-lg text-gray-900">{pt.title}</h3>}
                      {pt.text && <p className="mt-2 text-sm text-gray-600 leading-relaxed">{pt.text}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---------- more pictures ---------- */}
        {gallery.length > 0 && (
          <section className="py-12 md:py-16" data-testid="product-gallery">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <h2 className="font-display font-bold text-2xl md:text-3xl text-gray-900">More pictures</h2>
              <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {gallery.map((src, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 aspect-square">
                    <img src={src} alt={`${product.name} ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ---------- ask for a quote ---------- */}
        <section className="py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="rounded-3xl bg-gradient-to-r from-green-600 to-pink-600 text-white p-7 md:p-10 text-center">
              <h2 className="font-display font-bold text-2xl md:text-3xl">Want this for your celebration?</h2>
              <p className="mt-2 text-white/90">Tell us your date, quantity and design — we will send you a quote on WhatsApp.</p>
              <a href={quoteLink(product.name)} target="_blank" rel="noreferrer" className="mt-5 inline-block" data-testid="product-quote-btn-2">
                <Button className="bg-white text-green-700 hover:bg-gray-50 rounded-full px-7 h-12 text-base font-bold"><MessageCircle className="w-5 h-5 mr-2" /> Get a Quote on WhatsApp</Button>
              </a>
            </div>

            {/* ---------- other products ---------- */}
            <div className="mt-14">
              <h2 className="font-display font-bold text-2xl text-gray-900 mb-5">More from Mr. Coconetto</h2>
              {others.length > 0 && (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {others.map((o) => {
                    const OIcon = iconMap[o.icon] || Nut;
                    const src = productImage(o);
                    return (
                      <Link key={o.slug || o.name} to={`/products/${productSlug(o)}`} data-testid={`product-more-${o.slug}`} className="group rounded-2xl overflow-hidden border border-green-100 bg-white shadow-sm">
                        <div className="aspect-[4/3] bg-gradient-to-br from-green-50 to-pink-50 flex items-center justify-center overflow-hidden">
                          {src
                            ? <img src={src} alt={o.name} loading="lazy" className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500" />
                            : <OIcon className="w-12 h-12 text-green-700/60" strokeWidth={1.3} />}
                        </div>
                        <div className="p-4">
                          <div className="font-display font-bold text-gray-900">{o.name}</div>
                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-green-700">View details <ArrowRight className="w-3 h-3" /></span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
              <BantaCard className="mt-5" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingButtons />
    </div>
  );
};

export default ProductDetail;

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BANTA } from '../data/mock';

// Small Banta Bro pieces used outside the Banta Bro page: the banner on the home page
// and the card shown next to the products.

const dark = {
  backgroundColor: '#0c1a14',
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), radial-gradient(60% 90% at 88% 30%, rgba(34,120,80,0.3), transparent 70%)',
  backgroundSize: '22px 22px, 100% 100%',
};
const gold = 'text-[#dcb94f]';
const goldBtn = 'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#1b1606] bg-gradient-to-r from-[#ecd58b] via-[#d6b24a] to-[#b98f24] shadow-[0_10px_28px_-8px_rgba(214,178,74,0.7)] hover:brightness-105 active:scale-[0.98] transition';

/** Home page banner. Switch it on or off in Sections → Banta Bro page. */
export const BantaBanner = () => {
  if (!BANTA.showOnHome) return null;
  return (
    <section data-testid="home-banta-banner" className="text-white" style={dark}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 md:gap-12 items-center">
        <div>
          <span className={`text-[11px] font-semibold uppercase tracking-[0.28em] ${gold}`}>Also by Mr Coconetto</span>
          <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-tight text-balance">
            Banta Bro — <span className={`italic ${gold}`}>Luxury Retro</span> Goli Soda Bar
          </h2>
          {BANTA.about && <p className="mt-4 max-w-2xl text-white/80 leading-relaxed">{BANTA.about}</p>}
          <Link to="/banta-bro" data-testid="home-banta-link" className={`mt-7 ${goldBtn}`}>See the Banta Bro page <ArrowRight className="w-4 h-4" /></Link>
        </div>
        <Link to="/banta-bro" aria-label="Banta Bro" className="justify-self-center md:justify-self-end">
          <img src={BANTA.image} alt="Banta Bro goli soda bottles with custom labels" loading="lazy" className="w-56 sm:w-64 md:w-80 h-auto object-contain" />
        </Link>
      </div>
    </section>
  );
};

/** Card that leads to the Banta Bro page (products list, product pages). */
export const BantaCard = ({ className = '' }) => (
  <Link to="/banta-bro" data-testid="banta-card" className={`group relative flex flex-col sm:flex-row items-center gap-5 sm:gap-8 rounded-3xl overflow-hidden text-white p-6 sm:p-8 ${className}`} style={dark}>
    <img src={BANTA.image} alt="Banta Bro goli soda bottles with custom labels" loading="lazy" className="w-36 sm:w-44 h-auto object-contain shrink-0" />
    <div className="text-center sm:text-left">
      <span className={`text-[11px] font-semibold uppercase tracking-[0.28em] ${gold}`}>Also by Mr Coconetto</span>
      <h3 className="mt-2 font-display font-bold text-2xl sm:text-3xl leading-tight text-balance">Banta Bro — <span className={`italic ${gold}`}>Luxury Retro</span> Goli Soda Bar</h3>
      <p className="mt-2 text-sm text-white/75 max-w-xl">Customized glass bottles, signature flavors and a live bar counter for your event.</p>
      <span className={`mt-4 inline-flex items-center gap-2 text-sm font-semibold ${gold} group-hover:gap-3 transition-all`}>See the Banta Bro page <ArrowRight className="w-4 h-4" /></span>
    </div>
  </Link>
);

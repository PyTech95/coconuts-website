import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Crown, MessageCircle, ArrowDown, ArrowRight, BadgeCheck, Check, CheckCircle2, ShieldCheck, Phone, Mail, MapPin,
  Citrus, Sun, Flame, Grape, Beer, Snowflake, CupSoda, Martini, Users, WandSparkles, Box, Gift,
  MapPinned, Palette, ThermometerSnowflake, UserCheck, Sparkles, Star,
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import FloatingButtons from './FloatingButtons';
import { useToast } from '../hooks/use-toast';
import { API } from '../lib/api';
import { BRAND, BANTA, BANTA_FLAVORS, BANTA_PACKAGES, BANTA_ADDONS, BANTA_HIGHLIGHTS, waLink, quoteLink } from '../data/mock';

const icons = {
  Citrus, Sun, Flame, Grape, Beer, Snowflake, CupSoda, Martini, Users, WandSparkles, Box, Gift,
  MapPinned, Palette, ThermometerSnowflake, UserCheck, Sparkles, Star,
};
const iconOf = (name, fallback) => icons[name] || fallback;

// Soft colours for the flavour cards, in order (they repeat if more flavours are added).
const TINTS = [
  { chip: '#fef3c7', icon: '#b45309', tag: '#fef9c3', tagText: '#854d0e' },
  { chip: '#ffedd5', icon: '#ea580c', tag: '#ffedd5', tagText: '#9a3412' },
  { chip: '#d1fae5', icon: '#047857', tag: '#d1fae5', tagText: '#065f46' },
  { chip: '#f3e8ff', icon: '#7e22ce', tag: '#f3e8ff', tagText: '#6b21a8' },
  { chip: '#fdecc8', icon: '#b45309', tag: '#fdecc8', tagText: '#92400e' },
  { chip: '#e0e7ff', icon: '#4338ca', tag: '#e0e7ff', tagText: '#3730a3' },
];

const dark = {
  backgroundColor: '#0c1a14',
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), radial-gradient(60% 80% at 85% 20%, rgba(34,120,80,0.28), transparent 70%)',
  backgroundSize: '22px 22px, 100% 100%',
};
const goldBtn = 'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#1b1606] bg-gradient-to-r from-[#ecd58b] via-[#d6b24a] to-[#b98f24] shadow-[0_10px_28px_-8px_rgba(214,178,74,0.7)] hover:brightness-105 active:scale-[0.98] transition';
const lineBtn = 'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#f3e6b3] border border-[#d6b24a]/50 hover:bg-[#d6b24a]/10 active:scale-[0.98] transition';
const eyebrow = 'text-[11px] font-semibold uppercase tracking-[0.28em]';
const goldOnDark = 'text-[#dcb94f]';
const goldOnLight = 'text-[#8f6c13]'; // deeper gold: small words stay readable on the cream sections

// Links to the parts of the page. A part whose list was emptied in the editor is left out (and not drawn).
const anchors = () => [
  BANTA_FLAVORS.length > 0 && { id: 'banta-flavors', label: 'Flavors' },
  BANTA_PACKAGES.length > 0 && { id: 'banta-packages', label: 'Packages' },
  BANTA_ADDONS.length > 0 && { id: 'banta-addons', label: 'Add-ons' },
  BANTA_HIGHLIGHTS.length > 0 && { id: 'banta-highlights', label: 'Highlights' },
  { id: 'banta-quote', label: 'Get Quote' },
].filter(Boolean);
const goTo = (id) => (e) => {
  if (e) e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const Coin = ({ small }) => (
  <span
    aria-hidden="true"
    className={`${small ? 'w-10 h-10 text-sm' : 'w-11 h-11 text-base'} shrink-0 rounded-full inline-flex items-center justify-center font-display font-extrabold text-[#1b1606] bg-gradient-to-br from-[#f0dc98] via-[#d6b24a] to-[#a67c17] shadow-[0_4px_14px_-4px_rgba(214,178,74,0.8)]`}
  >
    BB
  </span>
);

const Lockup = ({ small }) => (
  <span className="inline-flex items-center gap-3">
    <Coin small={small} />
    <span className="leading-tight text-left">
      <span className="block font-display font-bold text-xl text-white">Banta <span className={goldOnDark}>Bro</span></span>
      <span className="block text-[10px] font-medium uppercase tracking-[0.3em] text-white/60">By Mr Coconetto</span>
    </span>
  </span>
);

// The intro keeps two phrases in gold, the way the client's design shows them.
const Intro = ({ text }) => String(text || '').split(/(customized glass bottles|Mr\.? Coconetto)/i).map((part, i) => (
  i % 2 ? <strong key={i} className="font-semibold text-[#ecd58b]">{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>
));

const prettyDate = (iso) => {
  const d = iso ? new Date(`${iso}T00:00:00`) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
};

const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const emptyForm = (eventType) => ({ name: '', phone: '', email: '', date: '', city: '', guests: '', eventType, interest: '' });

const BantaBro = () => {
  const { toast } = useToast();
  const eventTypes = (BANTA.eventTypes || []).filter(Boolean);
  const [form, setForm] = useState(() => emptyForm(eventTypes[0] || ''));
  const [missing, setMissing] = useState([]);
  const [sent, setSent] = useState(null);
  const ANCHORS = anchors();

  useEffect(() => {
    window.scrollTo(0, 0);
    const before = document.title;
    document.title = 'Banta Bro — Luxury Retro Goli Soda Bar | Mr. Coconetto';
    return () => { document.title = before; };
  }, []);

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setMissing((m) => m.filter((x) => x !== k)); };
  const choose = (name) => () => { setSent(null); setForm((f) => ({ ...f, interest: name })); goTo('banta-quote')(); };

  const message = () => [
    '🍾 *Banta Bro — Quote Request*',
    '',
    `Name: ${form.name.trim()}`,
    `Phone: ${form.phone.trim()}`,
    form.email.trim() ? `Email: ${form.email.trim()}` : null,
    `Event date: ${prettyDate(form.date) || form.date}`,
    `City / Venue: ${form.city.trim()}`,
    `Guests: ${String(form.guests).trim()}`,
    form.eventType ? `Event type: ${form.eventType}` : null,
    form.interest ? `Interested in: ${form.interest}` : null,
  ].filter((l) => l !== null).join('\n');

  const submit = (e) => {
    e.preventDefault();
    const need = ['name', 'phone', 'date', 'city', 'guests'].filter((k) => !String(form[k]).trim());
    if (need.length) {
      setMissing(need);
      toast({ title: 'Please fill in the boxes marked with *', variant: 'destructive' });
      document.getElementById(`banta-${need[0]}`)?.focus();
      return;
    }
    const link = waLink(message());
    // The request is also kept in WordPress (Enquiries). It is sent first and not waited for, so that
    // WhatsApp opens straight from the tap — phones block windows that open later.
    axios.post(`${API}/enquiries`, {
      name: form.name.trim(),
      whatsapp: form.phone.trim(),
      eventType: (form.eventType ? `Banta Bro · ${form.eventType}` : 'Banta Bro').slice(0, 60),
      eventDate: prettyDate(form.date) || form.date,
      location: form.city.trim(),
      quantity: `${String(form.guests).trim()} guests`,
      customization: ['Banta Bro quote request', form.interest ? `Interested in: ${form.interest}` : '', form.email.trim() ? `Email: ${form.email.trim()}` : ''].filter(Boolean).join(' · '),
    }).catch((err) => console.error('Enquiry save failed', err));
    window.open(link, '_blank');
    setSent({ name: form.name.trim().split(/\s+/)[0], link });
    toast({ title: 'Opening WhatsApp with your details…' });
  };

  const again = () => { setSent(null); setForm(emptyForm(eventTypes[0] || '')); setMissing([]); };

  const input = (k) => `w-full px-4 py-3 rounded-xl bg-[#fdfcf8] border text-[#10231b] placeholder-[#8a9084] text-sm focus:outline-none focus:ring-2 focus:ring-[#d6b24a] focus:border-[#d6b24a] ${missing.includes(k) ? 'border-red-400 ring-1 ring-red-300' : 'border-[#e3dfd0]'}`;
  const label = 'block mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#10231b]';
  const options = [...BANTA_PACKAGES.map((p) => p.name).filter(Boolean), 'Not sure yet — please advise'];

  return (
    <div className="bg-[#0c1a14]" data-testid="banta-page">
      <Header />
      <main className="pt-20 md:pt-28">
        {/* ------------------------------------------------ hero */}
        <section className="relative overflow-hidden text-white" style={dark}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-16 lg:pb-24">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
              <Lockup />
              <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-white/80" aria-label="Banta Bro sections">
                {ANCHORS.map((a) => <a key={a.id} href={`#${a.id}`} onClick={goTo(a.id)} className="hover:text-[#ecd58b] transition-colors">{a.label}</a>)}
              </nav>
              <a href={quoteLink('Banta Bro — Live Goli Soda Bar')} target="_blank" rel="noreferrer" data-testid="banta-book-btn" className={`${goldBtn} !px-4 sm:!px-5 !py-2.5 whitespace-nowrap`}>
                <MessageCircle className="w-4 h-4" /> <span className="hidden sm:inline">Book on WhatsApp</span><span className="sm:hidden">Book</span>
              </a>
            </div>
            <nav className="lg:hidden -mx-4 px-4 mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Banta Bro sections" style={{ scrollbarWidth: 'none' }}>
              {ANCHORS.map((a) => <a key={a.id} href={`#${a.id}`} onClick={goTo(a.id)} className="shrink-0 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/85">{a.label}</a>)}
            </nav>

            <div className="mt-8 lg:mt-14 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d6b24a]/30 bg-[#d6b24a]/10 px-4 py-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ecd58b]">
                  <Crown className="w-3.5 h-3.5 shrink-0" /> {BANTA.badge}
                </span>
                <h1 data-testid="banta-title" className="mt-6 font-display font-bold text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[4.2rem]">
                  Banta Bro — <span className={`block italic ${goldOnDark}`}>Luxury Retro</span> Goli Soda Bar
                </h1>
                <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-white/80"><Intro text={BANTA.intro} /></p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <a href="#banta-quote" onClick={goTo('banta-quote')} data-testid="banta-hero-quote" className={goldBtn}><MessageCircle className="w-4 h-4" /> Get Quote on WhatsApp</a>
                  {BANTA_FLAVORS.length > 0 && <a href="#banta-flavors" onClick={goTo('banta-flavors')} className={lineBtn}>{`Explore ${BANTA_FLAVORS.length} Flavors`} <ArrowDown className="w-4 h-4" /></a>}
                </div>
                {BANTA.stats?.length > 0 && (
                  <dl className="mt-10 pt-7 border-t border-white/10 grid grid-cols-3 gap-4 max-w-lg" data-testid="banta-stats">
                    {BANTA.stats.map((s, i) => (
                      <div key={i}>
                        <dd className={`font-display font-bold text-3xl lining-nums ${goldOnDark}`}>{s.value}</dd>
                        <dt className="mt-1 text-xs text-white/70">{s.label}</dt>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              <div className="rounded-[28px] border border-white/10 bg-white/[0.045] p-5 sm:p-7 shadow-2xl backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className={`${eyebrow} ${goldOnDark}`}>Live Bar Experience</span>
                  <span className="rounded-full border border-[#d6b24a]/40 bg-[#d6b24a]/10 px-3 py-1 text-[11px] font-semibold text-[#ecd58b]">VVIP Edition</span>
                </div>
                <div className="mt-5 rounded-2xl bg-[#0a1611] border border-white/5 p-3 flex items-center justify-center">
                  <img src={BANTA.image} alt="Banta Bro goli soda bottles with custom labels" data-testid="banta-image" className="w-full max-w-[500px] h-auto object-contain" />
                </div>
                <ul className="mt-5 space-y-3">
                  {(BANTA.cardPoints || []).map((p, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/90"><BadgeCheck className={`w-5 h-5 shrink-0 ${goldOnDark}`} /> {p}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ flavors */}
        {BANTA_FLAVORS.length > 0 && (
        <section id="banta-flavors" data-testid="banta-flavors" className="bg-[#faf7ef] py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <span className={`${eyebrow} ${goldOnLight}`}>Crafted for every palate</span>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-5xl text-[#10231b]">Our Signature <span className={`italic ${goldOnLight}`}>{`${BANTA_FLAVORS.length} Flavors`}</span></h2>
              <p className="mt-4 text-[#55645c]">Served ice-cold in authentic retro Codd-neck glass bottles with the iconic marble pop.</p>
            </div>
            <div className="mt-10 md:mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
              {BANTA_FLAVORS.map((f, i) => {
                const Icon = iconOf(f.icon, Sparkles);
                const t = TINTS[i % TINTS.length];
                return (
                  <article key={i} data-testid={`banta-flavor-${i}`} className="rounded-3xl bg-white p-6 sm:p-7 shadow-[0_18px_40px_-24px_rgba(16,35,27,0.35)]">
                    <span className="w-12 h-12 rounded-2xl inline-flex items-center justify-center" style={{ backgroundColor: t.chip, color: t.icon }}><Icon className="w-6 h-6" /></span>
                    {f.tag && <span className="mt-5 block w-fit rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: t.tag, color: t.tagText }}>{f.tag}</span>}
                    <h3 className="mt-3 font-display font-bold text-2xl text-[#10231b]">{f.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#55645c]">{f.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------ packages */}
        {BANTA_PACKAGES.length > 0 && (
        <section id="banta-packages" data-testid="banta-packages" className="text-white py-16 md:py-24" style={dark}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <span className={`${eyebrow} ${goldOnDark}`}>No hidden costs</span>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-5xl">Transparent <span className={`italic ${goldOnDark}`}>Pricing &amp; Packages</span></h2>
              <p className="mt-4 text-white/75">Simple, clear pricing designed for wedding planners, hospitality teams, and luxury hosts.</p>
            </div>
            <div className="mt-12 md:mt-16 grid md:grid-cols-3 gap-6 md:gap-7 items-stretch">
              {BANTA_PACKAGES.map((p, i) => {
                const Icon = iconOf(p.icon, CupSoda);
                const prices = (p.prices || []).filter((x) => x && (x.price || x.when));
                return (
                  <article
                    key={i}
                    data-testid={`banta-package-${i}`}
                    className={`relative flex flex-col rounded-[28px] p-6 sm:p-8 ${p.popular ? 'border-2 border-[#d6b24a] bg-[#0f211a] shadow-[0_0_44px_-14px_rgba(214,178,74,0.55)]' : 'border border-white/10 bg-white/[0.04]'}`}
                  >
                    {p.popular && <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#ecd58b] to-[#b98f24] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1b1606]">Most Popular</span>}
                    <span className={`w-12 h-12 rounded-2xl inline-flex items-center justify-center ${p.popular ? 'bg-gradient-to-br from-[#ecd58b] to-[#b98f24] text-[#1b1606]' : `bg-[#d6b24a]/[0.12] ${goldOnDark}`}`}><Icon className="w-6 h-6" /></span>
                    <h3 className="mt-6 font-display font-bold text-2xl leading-snug lining-nums">{p.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{p.text}</p>
                    <div className="mt-6 space-y-3">
                      {prices.map((x, n) => (x.when ? (
                        <div key={n} className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3 last:border-0 last:pb-0">
                          <span className="text-sm text-white/85">{x.when}</span>
                          <span className="whitespace-nowrap"><span className={`font-display font-bold text-2xl lining-nums ${goldOnDark}`}>{x.price}</span> <span className="text-xs text-white/60">{x.unit}</span></span>
                        </div>
                      ) : (
                        <div key={n} className="whitespace-nowrap"><span className={`font-display font-bold text-4xl lining-nums ${goldOnDark}`}>{x.price}</span> <span className="text-sm text-white/70">{x.unit}</span></div>
                      )))}
                      {p.note && <div className={`text-xs font-semibold ${goldOnDark}`}>{p.note}</div>}
                    </div>
                    <ul className="mt-6 space-y-3 flex-1">
                      {(p.points || []).filter(Boolean).map((pt, n) => (
                        <li key={n} className="flex items-start gap-2.5 text-sm text-white/90"><Check className={`w-4 h-4 mt-0.5 shrink-0 ${goldOnDark}`} /> {pt}</li>
                      ))}
                    </ul>
                    {p.button && <button type="button" onClick={choose(p.name)} data-testid={`banta-package-${i}-btn`} className={`mt-8 w-full ${p.popular ? goldBtn : lineBtn}`}>{p.button}</button>}
                  </article>
                );
              })}
            </div>
            {BANTA.paymentTerms && (
              <p data-testid="banta-terms" className="mt-10 mx-auto w-fit max-w-full rounded-2xl border border-[#d6b24a]/25 bg-[#d6b24a]/10 px-5 py-3.5 text-sm text-[#f3e6b3] flex items-start gap-2.5">
                <ShieldCheck className={`w-4 h-4 mt-0.5 shrink-0 ${goldOnDark}`} /> <span><strong className="font-semibold text-white">Payment Terms:</strong> {BANTA.paymentTerms}</span>
              </p>
            )}
          </div>
        </section>
        )}

        {/* ------------------------------------------------ add-ons */}
        {BANTA_ADDONS.length > 0 && (
        <section id="banta-addons" data-testid="banta-addons" className="bg-[#faf7ef] py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="lg:flex lg:items-end lg:justify-between gap-10">
              <div>
                <span className={`${eyebrow} ${goldOnLight}`}>Curated by Mr Coconetto</span>
                <h2 className="mt-3 font-display font-bold text-3xl sm:text-5xl text-[#10231b]">Luxury Event <span className={`italic ${goldOnLight}`}>Add-ons</span></h2>
              </div>
              <p className="mt-4 lg:mt-0 max-w-md text-[#55645c]">Complete your bar aesthetic with bespoke branded accessories that guests love to keep as souvenirs.</p>
            </div>
            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
              {BANTA_ADDONS.map((a, i) => {
                const Icon = iconOf(a.icon, Gift);
                const inner = (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <span className="w-12 h-12 rounded-2xl bg-[#f3eee0] text-[#10231b] inline-flex items-center justify-center"><Icon className="w-6 h-6" /></span>
                      {a.price && <span className={`font-display font-bold text-lg whitespace-nowrap lining-nums ${goldOnLight}`}>{a.price}</span>}
                    </div>
                    <h3 className="mt-5 font-display font-bold text-xl text-[#10231b]">{a.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#55645c]">{a.text}</p>
                    {a.link && <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#10231b] group-hover:gap-2.5 transition-all">View details <ArrowRight className="w-4 h-4" /></span>}
                  </>
                );
                const cls = 'group block h-full rounded-3xl bg-white p-6 sm:p-7 shadow-[0_18px_40px_-24px_rgba(16,35,27,0.35)]';
                if (!a.link) return <article key={i} data-testid={`banta-addon-${i}`} className={cls}>{inner}</article>;
                return /^https?:/i.test(a.link)
                  ? <a key={i} href={a.link} data-testid={`banta-addon-${i}`} className={`${cls} hover:-translate-y-1 transition-transform`}>{inner}</a>
                  : <Link key={i} to={a.link} data-testid={`banta-addon-${i}`} className={`${cls} hover:-translate-y-1 transition-transform`}>{inner}</Link>;
              })}
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------ highlights */}
        {BANTA_HIGHLIGHTS.length > 0 && (
        <section id="banta-highlights" data-testid="banta-highlights" className="bg-white py-14 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {BANTA_HIGHLIGHTS.map((h, i) => {
              const Icon = iconOf(h.icon, Star);
              return (
                <div key={i} data-testid={`banta-highlight-${i}`}>
                  <span className="w-12 h-12 rounded-xl bg-[#0c1a14] text-[#dcb94f] inline-flex items-center justify-center"><Icon className="w-6 h-6" /></span>
                  <h3 className="mt-4 font-display font-bold text-lg text-[#10231b]">{h.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#55645c]">{h.text}</p>
                </div>
              );
            })}
          </div>
        </section>
        )}

        {/* ------------------------------------------------ quote form */}
        <section id="banta-quote" data-testid="banta-quote" className="bg-[#faf7ef] py-16 md:py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="rounded-[28px] overflow-hidden bg-white shadow-[0_30px_70px_-34px_rgba(16,35,27,0.45)]">
              <div className="px-6 py-10 sm:px-10 text-center text-white" style={dark}>
                <span className={`${eyebrow} ${goldOnDark}`}>Instant WhatsApp booking</span>
                <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl">Get Your Custom <span className={`italic ${goldOnDark}`}>Quote</span></h2>
                <p className="mt-3 max-w-md mx-auto text-sm text-white/80">Fill in your event details below and submit to send a pre-filled inquiry directly to our WhatsApp desk.</p>
              </div>
              {sent ? (
                <div data-testid="banta-sent" className="p-8 sm:p-12 text-center">
                  <span className="mx-auto w-16 h-16 rounded-full bg-[#eaf6ee] text-[#15803d] flex items-center justify-center"><CheckCircle2 className="w-9 h-9" /></span>
                  <h3 className="mt-4 font-display font-bold text-2xl text-[#10231b]">Thank you{sent.name ? `, ${sent.name}` : ''}!</h3>
                  <p className="mt-2 max-w-md mx-auto text-sm text-[#55645c]">WhatsApp opens with your details filled in — press send there and our team will reply with your quote. If WhatsApp did not open, tap the button below.</p>
                  <a href={sent.link} target="_blank" rel="noreferrer" data-testid="banta-sent-whatsapp" className={`mt-6 ${goldBtn}`}><MessageCircle className="w-5 h-5" /> Open WhatsApp</a>
                  <div><button type="button" onClick={again} data-testid="banta-sent-again" className="mt-4 text-sm font-semibold text-[#10231b] underline underline-offset-4">Send another request</button></div>
                </div>
              ) : (
              <form onSubmit={submit} noValidate data-testid="banta-form" data-floating-clear className="p-6 sm:p-10 grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="banta-name" className={label}>Full name *</label>
                  <input id="banta-name" data-testid="banta-name" className={input('name')} placeholder="e.g., Rahul Sharma" value={form.name} onChange={set('name')} autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="banta-phone" className={label}>Phone number *</label>
                  <input id="banta-phone" data-testid="banta-phone" type="tel" inputMode="tel" className={input('phone')} placeholder="e.g., +91 98765 43210" value={form.phone} onChange={set('phone')} autoComplete="tel" />
                </div>
                <div>
                  <label htmlFor="banta-email" className={label}>Email address</label>
                  <input id="banta-email" data-testid="banta-email" type="email" inputMode="email" className={input('email')} placeholder="e.g., name@email.com" value={form.email} onChange={set('email')} autoComplete="email" />
                </div>
                <div>
                  <label htmlFor="banta-date" className={label}>Event date *</label>
                  <input id="banta-date" data-testid="banta-date" type="date" min={today} className={input('date')} value={form.date} onChange={set('date')} />
                </div>
                <div>
                  <label htmlFor="banta-city" className={label}>City / Venue *</label>
                  <input id="banta-city" data-testid="banta-city" className={input('city')} placeholder="e.g., Taj Palace, Delhi / Goa" value={form.city} onChange={set('city')} />
                </div>
                <div>
                  <label htmlFor="banta-guests" className={label}>Estimated guest count *</label>
                  <input id="banta-guests" data-testid="banta-guests" inputMode="numeric" className={input('guests')} placeholder="e.g., 250" value={form.guests} onChange={set('guests')} />
                </div>
                {eventTypes.length > 0 && (
                  <div>
                    <label htmlFor="banta-type" className={label}>Event type *</label>
                    <select id="banta-type" data-testid="banta-type" className={input('eventType')} value={form.eventType} onChange={set('eventType')}>
                      {eventTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                )}
                <div>
                  <label htmlFor="banta-interest" className={label}>I am interested in</label>
                  <select id="banta-interest" data-testid="banta-interest" className={input('interest')} value={form.interest} onChange={set('interest')}>
                    <option value="">Choose a package (optional)</option>
                    {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <button type="submit" data-testid="banta-submit" className={`sm:col-span-2 ${goldBtn} !py-4 !text-base`}>
                  <MessageCircle className="w-5 h-5" /> Send Quote Request on WhatsApp
                </button>
              </form>
              )}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ closing strip */}
        <section data-testid="banta-contact" className="text-white py-12 md:py-14" style={dark}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-8 md:gap-12 items-start">
            <div className="max-w-xl">
              <Lockup small />
              {BANTA.about && <p className="mt-4 text-sm leading-relaxed text-white/75">{BANTA.about}</p>}
            </div>
            <ul className="space-y-3 text-sm text-white/85 md:justify-self-end">
              {BANTA.address && <li className="flex items-start gap-3"><MapPin className={`w-4 h-4 mt-0.5 shrink-0 ${goldOnDark}`} /> <span>{BANTA.address}</span></li>}
              {BANTA.phones && (
                <li className="flex items-start gap-3"><Phone className={`w-4 h-4 mt-0.5 shrink-0 ${goldOnDark}`} />
                  <a href={`tel:${String(BANTA.phones).split('/')[0].replace(/[^+\d]/g, '')}`} className="inline-block py-2 -my-2 hover:text-white">{BANTA.phones}</a>
                </li>
              )}
              <li className="flex items-start gap-3"><Mail className={`w-4 h-4 mt-0.5 shrink-0 ${goldOnDark}`} /> <a href={`mailto:${BRAND.email}`} className="inline-block py-2 -my-2 hover:text-white break-all">{BRAND.email}</a></li>
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingButtons />
    </div>
  );
};

export default BantaBro;

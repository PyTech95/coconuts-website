import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Type, Sparkles, Phone, CheckCircle2, MessageCircle, Upload, X, Image as ImageIcon, Minus, Plus, Flag, Move, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import { CUSTOMIZER, waLink } from '../data/mock';
import { prepareImage } from '../lib/prepareImage';

import { API } from '../lib/api';

// The lettering styles a customer can choose. `size` = letter size as a share of the picture width.
const FONTS = [
  { id: 'script', label: 'Script', family: "'Dancing Script', cursive", weight: 700, size: 0.105, spacing: 0 },
  { id: 'classic', label: 'Classic', family: "'Playfair Display', Georgia, serif", weight: 700, size: 0.08, spacing: 0.01 },
  { id: 'modern', label: 'Modern', family: "'Poppins', Arial, sans-serif", weight: 600, size: 0.072, spacing: 0.04 },
];
const TEXT_SCALE = { min: 0.5, max: 2, step: 0.05, start: 1 };
const LOGO_SCALE = { min: 0.25, max: 1.2, step: 0.05, start: 0.5 };
const FLAG_MAX = 40;

// Where the name sits on the straw picture (share of that picture) and how much the flag leans.
const FLAG_BOX = { left: 58.2, top: 20.6, width: 42.2, height: 17.6, tilt: -5 };
// The straw picture is 360 x 330 and goes into the coconut at its bottom, 36.1% from its left.
const STRAW = { width: 56.6, anchor: 36.1 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, fallback) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? fallback : Number(v));

// Where things start on the coconut picture (0–100). Can be changed in the editor for another picture.
const homes = () => {
  const p = CUSTOMIZER.positions || {};
  const text = { x: clamp(num(p.textLeft, 50), 8, 92), y: clamp(num(p.textTop, 65), 8, 94) };
  return {
    text,
    textWithLogo: { x: text.x, y: clamp(text.y + 11, 8, 94) },
    logo: { x: text.x, y: clamp(text.y - 7, 8, 94) },
    straw: { x: num(p.strawLeft, 50), y: num(p.strawTop, 45.6), size: clamp(num(p.strawSize, 100), 30, 250) },
  };
};

let measurer = null;
const textWidth = (text, font, px) => {
  if (typeof document === 'undefined') return text.length * px * 0.5;
  if (!measurer) measurer = document.createElement('canvas').getContext('2d');
  if (!measurer) return text.length * px * 0.5;
  measurer.font = `${font.weight} ${px}px ${font.family}`;
  return measurer.measureText(text).width + text.length * font.spacing * px;
};
// Biggest letter size (up to maxPx) at which `text` still fits in `room` pixels.
const fitSize = (text, font, maxPx, room) => {
  const w = textWidth(text, font, 100);
  return w > 0 ? Math.min(maxPx, (room / w) * 100) : maxPx;
};

const sizeWord = (scale, range) => {
  const f = (scale - range.min) / (range.max - range.min);
  return f < 0.25 ? 'small' : f > 0.5 ? 'large' : 'medium';
};
const placeWord = (pos, home) => {
  const dx = pos.x - home.x;
  const dy = pos.y - home.y;
  const words = [dy < -6 ? 'upper' : dy > 6 ? 'lower' : '', dx < -6 ? 'left' : dx > 6 ? 'right' : ''].filter(Boolean);
  return words.length ? words.join(' ') : 'centre';
};

// The message that opens in WhatsApp once an order is placed.
const orderMessage = (o) => [
  'New Coconut Order 🥥',
  `Order No: ${o.order_number}`,
  `Print on Coconut: ${o.print_text || (o.logo_url ? '(logo only)' : '—')}`,
  o.font_style ? `Lettering Style: ${o.font_style}` : '',
  o.flag_text ? `Name on Straw Flag: ${String(o.flag_text).replace(/\s*\n\s*/g, ' / ')}` : '',
  o.design_notes ? `Design: ${o.design_notes}` : '',
  `Event: ${o.event_name}`,
  `Mobile: ${o.mobile}`,
  o.logo_url ? `Logo: ${o.logo_url}` : '',
].filter(Boolean).join('\n');

const roundBtn = 'w-10 h-10 shrink-0 rounded-full border border-white/40 text-white flex items-center justify-center hover:bg-white/15 active:scale-95 transition disabled:opacity-30';

const SizeRow = ({ label, value, range, onChange, testid }) => {
  const step = (dir) => onChange(clamp(+(value + dir * range.step * 2).toFixed(2), range.min, range.max));
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-[68px] shrink-0 text-sm font-semibold text-white">{label}</span>
      <button type="button" className={roundBtn} onClick={() => step(-1)} disabled={value <= range.min} aria-label={`${label}: smaller`} data-testid={`${testid}-size-minus`}>
        <Minus className="w-4 h-4" />
      </button>
      <input
        type="range" min={range.min} max={range.max} step={range.step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
        data-testid={`${testid}-resize-slider`}
        className="flex-1 min-w-0 h-2 accent-pink-500 cursor-pointer"
      />
      <button type="button" className={roundBtn} onClick={() => step(1)} disabled={value >= range.max} aria-label={`${label}: bigger`} data-testid={`${testid}-size-plus`}>
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};

const Customizer = () => {
  const { toast } = useToast();
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const movedRef = useRef({ text: false, logo: false });
  const home = homes();
  const showStraw = CUSTOMIZER.straw !== false && !!CUSTOMIZER.strawImage;

  const [printText, setPrintText] = useState('');
  const [flagText, setFlagText] = useState('');
  const [eventName, setEventName] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoPath, setLogoPath] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [fontId, setFontId] = useState(FONTS[0].id);
  const [textPos, setTextPos] = useState(home.text);
  const [textScale, setTextScale] = useState(TEXT_SCALE.start);
  const [logoPos, setLogoPos] = useState(home.logo);
  const [logoScale, setLogoScale] = useState(LOGO_SCALE.start);
  const [dragging, setDragging] = useState(null);
  const [stageW, setStageW] = useState(340);
  const [, setFontsReady] = useState(0);

  const font = FONTS.find((f) => f.id === fontId) || FONTS[0];

  // The picture scales with the screen; letter sizes follow its width.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const measure = () => setStageW(el.getBoundingClientRect().width || 340);
    measure();
    let ro;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(measure); ro.observe(el); }
    window.addEventListener('resize', measure);
    return () => { if (ro) ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  // Measure the flag name again once the web fonts have arrived.
  useEffect(() => {
    let alive = true;
    const again = () => { if (alive) setFontsReady((n) => n + 1); };
    if (typeof document !== 'undefined' && document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(again).catch(() => {});
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', again);
    }
    return () => {
      alive = false;
      if (typeof document !== 'undefined' && document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', again);
    };
  }, []);

  // ---- drag to move (mouse, finger or pen) ----
  const setPos = (target, pos) => (target === 'text' ? setTextPos : setLogoPos)({ x: clamp(pos.x, 8, 92), y: clamp(pos.y, 8, 94) });

  const startDrag = (target) => (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const box = canvasRef.current?.getBoundingClientRect();
    if (!box || !box.width) return;
    const pos = target === 'text' ? textPos : logoPos;
    dragRef.current = {
      target,
      id: e.pointerId,
      dx: e.clientX - (box.left + (pos.x / 100) * box.width),
      dy: e.clientY - (box.top + (pos.y / 100) * box.height),
    };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    if (e.pointerType === 'mouse') e.preventDefault();
    setDragging(target);
  };
  const moveDrag = (e) => {
    const d = dragRef.current;
    const box = canvasRef.current?.getBoundingClientRect();
    if (!d || d.id !== e.pointerId || !box || !box.width) return;
    movedRef.current[d.target] = true;
    setPos(d.target, { x: ((e.clientX - d.dx - box.left) / box.width) * 100, y: ((e.clientY - d.dy - box.top) / box.height) * 100 });
  };
  const endDrag = (e) => {
    if (dragRef.current && dragRef.current.id === e.pointerId) { dragRef.current = null; setDragging(null); }
  };
  const nudge = (target) => (e) => {
    const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!steps) return;
    e.preventDefault();
    const by = e.shiftKey ? 5 : 1.5;
    const pos = target === 'text' ? textPos : logoPos;
    movedRef.current[target] = true;
    setPos(target, { x: pos.x + steps[0] * by, y: pos.y + steps[1] * by });
  };
  const dragProps = (target) => ({
    onPointerDown: startDrag(target),
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
    onKeyDown: nudge(target),
    tabIndex: 0,
  });

  const resetLayout = () => {
    movedRef.current = { text: false, logo: false };
    setTextPos(logoPreview ? home.textWithLogo : home.text);
    setTextScale(TEXT_SCALE.start);
    setLogoPos(home.logo);
    setLogoScale(LOGO_SCALE.start);
  };

  const resetLogo = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoPreview('');
    setLogoUrl('');
    setLogoPath('');
    setLogoPos(home.logo);
    setLogoScale(LOGO_SCALE.start);
    movedRef.current.logo = false;
    if (!movedRef.current.text) setTextPos(home.text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let upload;
    try {
      upload = await prepareImage(file);
    } catch (err) {
      toast({ title: 'Unsupported file', description: 'Please upload a PNG, JPG, GIF, WEBP or phone photo.', variant: 'destructive' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (upload.size > 5 * 1024 * 1024) {
      toast({ title: 'Image too large', description: 'Please upload an image under 5 MB.', variant: 'destructive' });
      return;
    }
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoPreview(URL.createObjectURL(upload));
    // Logo above, words below — unless the customer has already placed the words.
    if (!movedRef.current.text) setTextPos(home.textWithLogo);
    setLogoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', upload, upload.name);
      const res = await axios.post(`${API}/upload-logo`, fd);
      setLogoPath(res.data.path);
      setLogoUrl(res.data.url);
      toast({ title: 'Logo added', description: 'Your logo will be engraved by our team.' });
    } catch (err) {
      console.error('Logo upload failed', err);
      toast({ title: 'Logo upload failed', description: 'Please try a different image or continue without one.', variant: 'destructive' });
      resetLogo();
    } finally {
      setLogoUploading(false);
    }
  };

  const field =
    'w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500';

  const flagLines = flagText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 2);
  const flagClean = flagLines.join('\n');

  const designNotes = () => {
    const notes = [];
    if (printText.trim()) notes.push(`Text ${sizeWord(textScale, TEXT_SCALE)}, ${placeWord(textPos, logoPreview ? home.textWithLogo : home.text)}`);
    if (logoPreview) notes.push(`Logo ${sizeWord(logoScale, LOGO_SCALE)}, ${placeWord(logoPos, home.logo)}`);
    return notes.join(' · ');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eventName.trim() || !mobile.trim()) {
      toast({ title: 'Please fill in the required fields', description: 'Event name and mobile number are required.', variant: 'destructive' });
      return;
    }
    if (!printText.trim() && !logoPreview && !flagClean) {
      toast({ title: 'Add text or a logo', description: 'Enter print text, a flag name or upload a logo to place your order.', variant: 'destructive' });
      return;
    }
    if (logoUploading) {
      toast({ title: 'Logo still uploading', description: 'Please wait a moment for the logo to finish uploading.' });
      return;
    }
    setSubmitting(true);
    const details = {
      print_text: printText.trim(),
      event_name: eventName.trim(),
      mobile: mobile.trim(),
      logo_url: logoUrl,
      logo_path: logoPath,
      font_style: printText.trim() || flagClean ? font.label : '',
      flag_text: flagClean,
      design_notes: designNotes(),
    };
    let placed;
    try {
      const res = await axios.post(`${API}/orders`, details);
      placed = { ...details, ...res.data };
      setOrder(placed);
      toast({ title: `Order placed! ${placed.order_number}`, description: 'Opening WhatsApp to confirm your order…' });
    } catch (err) {
      console.error('Order failed', err);
      toast({ title: 'Could not place the order', description: 'Please try again or reach us on WhatsApp.', variant: 'destructive' });
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    window.open(waLink(orderMessage(placed)), '_blank');
  };

  const startAgain = () => {
    setOrder(null);
    setPrintText('');
    setFlagText('');
    setEventName('');
    setMobile('');
    resetLogo();
    movedRef.current = { text: false, logo: false };
    setTextPos(home.text);
    setTextScale(TEXT_SCALE.start);
  };

  // ---- sizes on the picture ----
  const textPx = stageW * font.size * textScale;
  const strawPx = stageW * (STRAW.width / 100) * (home.straw.size / 100);
  const flagRoom = strawPx * (FLAG_BOX.width / 100) * 0.94;
  const flagTall = strawPx * (330 / 360) * (FLAG_BOX.height / 100);
  let flagShown = flagLines.length ? flagLines : ['Your Name'];
  let flagSizes;
  let flagSplit = false; // one long name broken over two lines
  if (flagShown.length === 1 && fitSize(flagShown[0], font, flagTall * 0.6, flagRoom) < flagTall * 0.36 && flagShown[0].includes(' ')) {
    const line = flagShown[0];
    const cut = line.split('').reduce((best, ch, i) => (ch === ' ' && Math.abs(i - line.length / 2) < Math.abs(best - line.length / 2) ? i : best), -999);
    flagShown = [line.slice(0, cut), line.slice(cut + 1)];
    flagSplit = true;
  }
  if (flagShown.length > 1) {
    const big = flagTall * (flagSplit ? 0.42 : 0.5);
    const small = flagTall * (flagSplit ? 0.42 : 0.34);
    flagSizes = [fitSize(flagShown[0], font, big, flagRoom), fitSize(flagShown[1], font, small, flagRoom)];
    if (flagSplit) flagSizes = [Math.min(...flagSizes), Math.min(...flagSizes)];
  } else {
    flagSizes = [fitSize(flagShown[0], font, flagTall * 0.6, flagRoom)];
  }
  const grabbed = 'outline outline-2 outline-dashed outline-pink-400 outline-offset-4';

  return (
    <section id="customize" data-testid="customizer-section" className="section-pad bg-blush overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="uppercase tracking-[0.3em] text-xs font-bold text-pink-600">{CUSTOMIZER.label}</span>
          <h2 className="mt-2 font-display font-extrabold text-4xl md:text-5xl text-gray-900">
            {CUSTOMIZER.title} <span className="font-script text-pink-600 font-normal">{CUSTOMIZER.script}</span>
          </h2>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto">{CUSTOMIZER.subtitle}</p>
          <p className="mt-3 text-xs text-gray-500 max-w-2xl mx-auto bg-green-50 border border-green-100 rounded-full px-4 py-2 inline-block">
            🥥 {CUSTOMIZER.engraveNote}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          {/* Live preview */}
          <div data-testid="coconut-preview" className="relative rounded-3xl overflow-hidden bg-black shadow-2xl p-3 sm:p-6 flex flex-col justify-center">
            <span className="absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 bg-white/95 text-pink-600 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full pointer-events-none">
              <Sparkles className="w-3.5 h-3.5" /> Live Preview
            </span>

            {/* Turns a logo into a brown engraving: dark parts go brown, white stays white (and so disappears on the coconut). */}
            <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
              <filter id="mc-engrave" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0.1582 0.5322 0.0537 0 0.3045  0.1966 0.6613 0.0668 0 0.1357  0.2271 0.7641 0.0771 0 0.0013  0 0 0 1 0" />
              </filter>
            </svg>

            <div className="relative w-full max-w-[420px] mx-auto">
              <div style={{ paddingTop: '125%' }} />
              <div ref={canvasRef} data-testid="coconut-canvas" className="absolute inset-0 select-none">
                <img
                  src={CUSTOMIZER.image}
                  alt="Personalized coconut live preview"
                  className="absolute inset-0 w-full h-full object-contain"
                  draggable={false}
                />

                {/* Straw with the name flag */}
                {showStraw && (
                  <div
                    data-testid="preview-straw"
                    className="absolute z-10 pointer-events-none"
                    style={{
                      left: `${home.straw.x}%`,
                      top: `${home.straw.y}%`,
                      width: `${STRAW.width * (home.straw.size / 100)}%`,
                      transform: `translate(-${STRAW.anchor}%, -100%)`,
                    }}
                  >
                    <img src={CUSTOMIZER.strawImage} alt="" className="block w-full h-auto" draggable={false} />
                    <div
                      data-testid="preview-flag-text"
                      className="absolute flex flex-col items-center justify-center text-center overflow-hidden"
                      style={{
                        left: `${FLAG_BOX.left}%`,
                        top: `${FLAG_BOX.top}%`,
                        width: `${FLAG_BOX.width}%`,
                        height: `${FLAG_BOX.height}%`,
                        transform: `translate(-50%, -50%) rotate(${FLAG_BOX.tilt}deg)`,
                        fontFamily: font.family,
                        fontWeight: font.weight,
                        lineHeight: 1.08,
                        opacity: flagLines.length ? 1 : 0.4,
                      }}
                    >
                      {flagShown.map((line, i) => (
                        <span
                          key={i}
                          className="block whitespace-nowrap"
                          style={{ fontSize: `${flagSizes[i]}px`, letterSpacing: `${font.spacing}em`, color: i === 0 || flagSplit ? '#14532d' : '#be185d' }}
                        >
                          {line}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Logo: drag to move, slider to resize (shown the way it is engraved) */}
                {logoPreview && (
                  <img
                    src={logoPreview}
                    alt="Your logo preview"
                    data-testid="preview-logo"
                    data-floating-clear
                    aria-label="Your logo. Drag to move it."
                    {...dragProps('logo')}
                    className={`absolute z-20 object-contain cursor-grab active:cursor-grabbing select-none touch-none rounded-md ${dragging === 'logo' ? grabbed : 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-pink-400'}`}
                    style={{
                      left: `${logoPos.x}%`,
                      top: `${logoPos.y}%`,
                      width: `${logoScale * 52}%`,
                      transform: 'translate(-50%, -50%)',
                      filter: 'url(#mc-engrave)',
                      mixBlendMode: 'multiply',
                      WebkitTouchCallout: 'none',
                    }}
                    draggable={false}
                  />
                )}

                {/* Words on the coconut: drag to move, slider to resize */}
                <div
                  data-testid="preview-text-block"
                  data-floating-clear
                  role="group"
                  aria-label="Words on the coconut. Drag to move them."
                  {...dragProps('text')}
                  className={`absolute z-20 flex flex-col items-center text-center cursor-grab active:cursor-grabbing select-none touch-none rounded-lg ${dragging === 'text' ? grabbed : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-pink-300/70 hover:outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-pink-400 focus-visible:outline-offset-4'}`}
                  style={{ left: `${textPos.x}%`, top: `${textPos.y}%`, width: '58%', transform: 'translate(-50%, -50%)', WebkitTouchCallout: 'none' }}
                >
                  <div
                    data-testid="preview-print-text"
                    className="w-full whitespace-pre-line"
                    style={{
                      fontFamily: font.family,
                      fontWeight: font.weight,
                      letterSpacing: `${font.spacing}em`,
                      fontSize: `${textPx}px`,
                      lineHeight: 1.12,
                      overflowWrap: 'anywhere',
                      color: '#5a3212',
                      opacity: 0.92,
                      textShadow: '0 1px 0 rgba(255,255,255,0.45), 0 -1px 1px rgba(60,28,6,0.28)',
                    }}
                  >
                    {printText || (logoPreview ? '' : 'Your Text')}
                  </div>
                  {eventName && (
                    <div
                      data-testid="preview-event-name"
                      className="mt-1 font-display font-semibold w-full"
                      style={{ color: '#5b3f24', fontSize: `${Math.max(9, textPx * 0.34)}px`, lineHeight: 1.2, overflowWrap: 'anywhere' }}
                    >
                      {eventName}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Style + size */}
            <div data-testid="preview-controls" data-floating-clear className="relative z-30 w-full max-w-[420px] mx-auto mt-3 space-y-3">
              <div role="radiogroup" aria-label="Lettering style" className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/10">
                {FONTS.map((f) => {
                  const on = f.id === font.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setFontId(f.id)}
                      data-testid={`font-style-${f.id}`}
                      className={`h-10 rounded-full transition-colors ${on ? 'bg-white text-gray-900 shadow' : 'text-white hover:bg-white/10'}`}
                      style={{ fontFamily: f.family, fontWeight: f.weight, fontSize: f.id === 'script' ? '1.2rem' : '0.95rem', letterSpacing: `${f.spacing}em` }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
              <SizeRow label="Text size" value={textScale} range={TEXT_SCALE} onChange={setTextScale} testid="text" />
              {logoPreview && <SizeRow label="Logo size" value={logoScale} range={LOGO_SCALE} onChange={setLogoScale} testid="logo" />}
              <div className="flex items-center justify-between gap-3 text-xs text-white/70">
                <span className="inline-flex items-center gap-1.5"><Move className="w-3.5 h-3.5 shrink-0" /> Drag the text or logo to move it</span>
                <button type="button" onClick={resetLayout} data-testid="preview-reset" className="inline-flex items-center gap-1 shrink-0 min-h-[40px] pl-3 -my-2 underline underline-offset-2 hover:text-white">
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-3xl bg-white border border-gray-100 shadow-xl p-6 md:p-8">
            {order ? (
              <div data-testid="order-success" className="h-full flex flex-col items-center justify-center text-center py-6">
                <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="mt-4 font-display font-bold text-2xl text-gray-900">Order Received!</h3>
                <p className="mt-1 text-gray-600">Your order number is</p>
                <p className="mt-1 font-display font-extrabold text-3xl text-pink-600 tracking-wide">{order.order_number}</p>
                <p className="mt-3 text-sm text-gray-600 max-w-sm">
                  We've opened WhatsApp so you can confirm production &amp; payment. Our team will also call you shortly.
                </p>
                <a
                  href={waLink(orderMessage(order))}
                  target="_blank"
                  rel="noreferrer"
                  data-testid="order-success-whatsapp"
                  className="mt-5 inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-full px-6 py-3 text-sm font-semibold shadow-lg"
                >
                  <MessageCircle className="w-4 h-4" /> Open WhatsApp
                </a>
                <Button onClick={startAgain} variant="outline" className="mt-3 rounded-full border-pink-300 text-pink-700 hover:bg-pink-50">
                  Design Another Coconut
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} data-testid="order-form" className="space-y-5">
                <div>
                  <label className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-gray-800">
                    <span className="inline-flex items-center gap-2"><Type className="w-4 h-4 text-pink-600" /> Print on Coconut</span>
                    <span className="w-full sm:w-auto text-xs font-normal text-gray-400">(optional if you add a logo · press Enter for a new line · max {CUSTOMIZER.maxChars})</span>
                  </label>
                  <textarea
                    data-testid="order-print-text"
                    rows={4}
                    className={`${field} mt-2 resize-none`}
                    placeholder={"e.g.\nRadha\nand\nRupesh"}
                    maxLength={CUSTOMIZER.maxChars}
                    value={printText}
                    onChange={(e) => setPrintText(e.target.value)}
                  />
                  <div className="text-right text-xs text-gray-400 mt-1">{printText.length}/{CUSTOMIZER.maxChars}</div>
                </div>

                {showStraw && (
                  <div>
                    <label className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-gray-800">
                      <span className="inline-flex items-center gap-2"><Flag className="w-4 h-4 text-pink-600" /> Name on the Straw Flag</span>
                      <span className="w-full sm:w-auto text-xs font-normal text-gray-400">(optional · press Enter for a second line)</span>
                    </label>
                    <textarea
                      data-testid="order-flag-text"
                      rows={2}
                      className={`${field} mt-2 resize-none`}
                      placeholder={"e.g. Radha & Rupesh\nJust Married"}
                      maxLength={FLAG_MAX}
                      value={flagText}
                      onChange={(e) => setFlagText(e.target.value.split('\n').slice(0, 2).join('\n'))}
                    />
                  </div>
                )}

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-800">
                    <Sparkles className="w-4 h-4 text-pink-600" /> Event Name <span className="text-pink-600">*</span>
                  </label>
                  <input
                    data-testid="order-event-name"
                    className={`${field} mt-2`}
                    placeholder="e.g. Priya & Rohan's Sangeet"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-800">
                    <Phone className="w-4 h-4 text-pink-600" /> Mobile Number <span className="text-pink-600">*</span>
                  </label>
                  <input
                    data-testid="order-mobile"
                    className={`${field} mt-2`}
                    placeholder="+91 98xxxxxxxx"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                  />
                </div>

                <div>
                  <label className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-gray-800">
                    <span className="inline-flex items-center gap-2"><ImageIcon className="w-4 h-4 text-pink-600" /> Add a Logo / Image</span>
                    <span className="w-full sm:w-auto text-xs font-normal text-gray-400">(optional — PNG, JPG · max 5MB)</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    data-testid="order-logo-input"
                    className="hidden"
                  />
                  {!logoPreview ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="order-logo-trigger"
                      className="mt-2 w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl border-2 border-dashed border-pink-200 text-pink-600 hover:bg-pink-50 text-sm font-medium transition-colors"
                    >
                      <Upload className="w-4 h-4" /> Upload your logo or artwork
                    </button>
                  ) : (
                    <div className="mt-2 flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50">
                      <img src={logoPreview} alt="Logo preview" className="w-12 h-12 rounded-lg object-contain bg-white border border-gray-100" />
                      <div className="flex-1 text-sm text-gray-700">
                        {logoUploading ? 'Uploading…' : 'Logo ready ✓'}
                      </div>
                      <button type="button" onClick={resetLogo} data-testid="order-logo-remove" aria-label="Remove logo" className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-pink-600 hover:border-pink-300">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
                  <p className="text-xs text-gray-500 flex-1">
                    You'll get an order number instantly. We'll call you to confirm production &amp; payment.
                  </p>
                  <Button type="submit" disabled={submitting} data-testid="order-submit" data-floating-clear className="bg-green-600 hover:bg-green-700 text-white rounded-full px-8 py-6 font-semibold shadow-lg">
                    {submitting ? 'Submitting…' : (<><MessageCircle className="w-4 h-4 mr-2" /> Submit Order</>)}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Customizer;

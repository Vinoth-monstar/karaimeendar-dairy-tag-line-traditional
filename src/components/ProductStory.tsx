import { useStorefrontLanguage } from './StorefrontLanguage'
import { categoriesFor, productsFor } from '@/data/local-products'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, MessageCircle, Pause, Phone, Play, RotateCcw, X } from 'lucide-react'
import { enquiryUrl } from '@/data/products'
import type { Product } from '@/data/products'

type Props = { product: Product; onClose: () => void; onSelect: (product: Product) => void }

export function ProductStory({ product, onClose, onSelect }: Props) {
  const { language, t } = useStorefrontLanguage()
  const categories = categoriesFor(language)
  const products = productsFor(language)
  const dialog = useRef<HTMLDialogElement>(null)
  const [elapsed, setElapsed] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [replay, setReplay] = useState(0)
  const ended = elapsed >= 12
  const stage = Math.min(2, Math.floor(elapsed / 4))
  const index = products.findIndex((item) => item.id === product.id)

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const element = dialog.current
    element?.showModal()
    document.body.style.overflow = 'hidden'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false)
    return () => {
      document.body.style.overflow = previousOverflow
      element?.close()
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
    }
  }, [])

  useEffect(() => {
    if (!playing || ended) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setElapsed((value) => Math.min(12, value + 0.1))
    }, 100)
    return () => window.clearInterval(timer)
  }, [playing, ended])

  function restart() {
    setElapsed(0)
    setReplay((value) => value + 1)
    setPlaying(true)
  }

  return (
    <dialog ref={dialog} aria-labelledby="story-title" className="story-dialog" onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="relative grid min-w-0 md:grid-cols-[1.05fr_1fr]">
        <button type="button" onClick={onClose} autoFocus className="absolute right-3 top-3 z-20 flex size-10 items-center justify-center rounded-full border border-navy/10 bg-white text-navy shadow-sm transition hover:bg-cream" aria-label={t("Close product story", "படக்கதையை மூடு")}><X size={19} /></button>
        <div className="relative aspect-[4/4] min-w-0 overflow-hidden bg-sand md:aspect-[4/5]">
          <img key={replay} src={product.image} alt={product.alt} className="story-image absolute inset-0 h-full w-full object-cover" style={{ animationPlayState: playing && !ended ? 'running' : 'paused' }} />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-transparent to-navy/20" />
          <div className="absolute left-5 right-5 top-5 flex gap-1.5" aria-label={t(`${Math.round(elapsed)} of 12 seconds`, `12 விநாடிகளில் ${Math.round(elapsed)}`)}>
            {[0, 1, 2].map((part) => <div key={part} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/35"><div className="h-full bg-white transition-[width] duration-100 ease-linear" style={{ width: `${Math.max(0, Math.min(100, (elapsed - part * 4) / 4 * 100))}%` }} /></div>)}
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white md:p-8">
            <p className="mb-3 text-[10px] font-bold tracking-[0.2em]">{t("TRADITIONAL TASTE. PURE QUALITY.", "பாரம்பரிய சுவை. தூய தரம்.")}</p>
            <p key={stage} className="story-caption font-display text-3xl leading-tight md:text-4xl" aria-live="polite">{product.captions[stage]}</p>
            <div className="mt-6 flex items-center gap-3">
              <button type="button" onClick={() => ended ? restart() : setPlaying(!playing)} className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white hover:bg-white/25" aria-label={ended ? t("Replay product story", "படக்கதையை மீண்டும் இயக்கு") : playing ? t("Pause product story", "படக்கதையை இடைநிறுத்து") : t("Play product story", "படக்கதையை இயக்கு")}>{ended ? <RotateCcw size={17} /> : playing ? <Pause size={17} /> : <Play size={17} />}</button>
              <span className="text-xs font-medium">{ended ? t("Replay the goodness", "மீண்டும் பார்க்க") : playing ? t("A little story of goodness", "பொருளின் படக்கதை") : t("Story paused", "படக்கதை இடைநிறுத்தப்பட்டது")}</span>
              <span className="ml-auto font-mono text-xs">0:{String(Math.min(12, Math.floor(elapsed))).padStart(2, '0')} / 0:12</span>
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col justify-center bg-cream p-7 md:p-10">
          <span className="eyebrow mb-5">{categories.find((category) => category.id === product.category)?.name}</span>
          <h2 id="story-title" className="font-display text-3xl leading-tight text-navy md:text-4xl">{product.name}</h2>
          <p className="mt-3 text-sm font-semibold text-blue">{product.note}</p>
          <p className="mt-5 text-sm leading-7 text-muted">{product.description}</p>
          <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-muted">{t("Please contact us for current prices, pack sizes and availability. Product photography is illustrative; packaging may vary.", "இன்றைய விலை, அளவுகள் மற்றும் இருப்புக்கு எங்களைத் தொடர்புகொள்ளுங்கள். படங்கள் விளக்கத்திற்காக. பொட்டலத்தின் தோற்றம் மாறலாம்.")}</p>
          <a href={enquiryUrl(product.name, language)} target="_blank" rel="noreferrer" className="button-primary mt-7 w-full"><MessageCircle size={17} /> {t("Enquire on WhatsApp", "வாட்ஸ்ஆப்பில் கேட்க")} <ArrowRight size={16} /></a>
          <a href="tel:+919843031867" className="mt-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-navy"><Phone size={14} /> {t("Call 98430 31867", "அழைக்க 98430 31867")}</a>
          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <button type="button" className="story-nav" onClick={() => onSelect(products[(index - 1 + products.length) % products.length])} aria-label={t("Previous product", "முந்தைய பொருள்")}><ArrowLeft size={17} /> {t("Previous", "முந்தையது")}</button>
            <span className="text-[10px] tabular-nums text-muted">{String(index + 1).padStart(2, '0')} / 19</span>
            <button type="button" className="story-nav" onClick={() => onSelect(products[(index + 1) % products.length])} aria-label={t("Next product", "அடுத்த பொருள்")}>{t("Next", "அடுத்தது")} <ArrowRight size={17} /></button>
          </div>
          <p className="mt-5 text-center text-[10px] text-muted">{t("Animated photo story · 12 seconds · No sound", "படக்கதை · 12 விநாடிகள் · ஒலி இல்லை")}</p>
        </div>
      </div>
    </dialog>
  )
}

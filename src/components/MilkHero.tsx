import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ShoppingBasket, MapPin, Pause, Play, Plus, X } from 'lucide-react'
import { enquiryUrl, logo } from '@/data/products'
import { useStorefrontLanguage } from './StorefrontLanguage'
import { useMilkSelection } from './MilkSelection'
import { flavoursFor } from '@/data/milk-flavours'
import type { MilkFlavour } from '@/data/milk-flavours'
import type { createMilkScene } from '@/lib/milk-scene'

type Props = { onStory: (id: string) => void; storyOpen: boolean; catalogueHref: string }
const flavours: MilkFlavour[] = ['cow', 'rose', 'badam']
const slideDuration = 6000
const volumes = [0.5, 1, 2]
const glyphs = 'COWRSEBADMILK'

function CreamWord({ word, side }: { word: string; side: 'left' | 'right' }) {
  function wobble(event: PointerEvent<HTMLSpanElement>) {
    const glyph = event.currentTarget
    if (glyph.closest('[data-motion="paused"]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    glyph.getAnimations().forEach(animation => animation.cancel())
    glyph.animate([
      { transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.14,.82) rotate(-8deg)', offset: .18 },
      { transform: 'scale(.94,1.12) rotate(6deg)', offset: .43 }, { transform: 'scale(1.04,.96) rotate(-2deg)', offset: .7 },
      { transform: 'scale(1) rotate(0)' },
    ], { duration: 660, easing: 'ease-in-out' })
  }
  return <div className={`cream-word cream-${side}`} data-length={word.length} aria-hidden="true">
    {Array.from(word, (letter, index) => <span className="cream-cell" data-letter={letter} key={index} style={{ '--order': index } as CSSProperties}>
      <span className="cream-glyph" onPointerEnter={wobble} style={{ backgroundPositionX: `${glyphs.indexOf(letter) / (glyphs.length - 1) * 100}%` }} />
    </span>)}
  </div>
}

export function MilkHero({ onStory, storyOpen, catalogueHref }: Props) {
  const { language, t } = useStorefrontLanguage()
  const { flavour, setFlavour, litres, setLitres, crate, setCrate, motion, setMotion } = useMilkSelection()
  const milkFlavours = flavoursFor(language)
  const volumeLabel = (amount: number) => `${amount === 0.5 ? '½' : amount} ${t('L', 'லி')}`
  const preferenceReady = motion !== null
  const [ready, setReady] = useState(false)
  const [intro, setIntro] = useState(true)
  const [addition, setAddition] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  const [inView, setInView] = useState(false)
  const [overControl, setOverControl] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const [crateOpen, setCrateOpen] = useState(false)
  const hero = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const scene = useRef<ReturnType<typeof createMilkScene> | null>(null)
  const animateBottle = motion === true && !storyOpen && !crateOpen
  const current = useRef({ flavour, litres, animateBottle })
  current.current = { flavour, litres, animateBottle }
  const milk = milkFlavours[flavour]
  const index = flavours.indexOf(flavour)
  const rotating = motion === true && inView && !overControl && !keyboardFocus && !storyOpen && !crateOpen
  const count = crate.reduce((total, item) => total + item.count, 0)
  const request = crate.map(item => `${item.count} × ${volumeLabel(item.litres)} ${milkFlavours[item.flavour].name}`).join(', ')

  useEffect(() => {
    if (!preferenceReady) return
    let cancelled = false
    let renderer: ReturnType<typeof createMilkScene> | undefined
    void import('@/lib/milk-scene').then(({ createMilkScene: create }) => {
      if (cancelled || !canvas.current) return
      renderer = create(canvas.current, () => { if (!cancelled) setReady(false) }, language)
      renderer.setMotion(current.current.animateBottle)
      renderer.setFlavour(current.current.flavour)
      renderer.setVolume(current.current.litres)
      scene.current = renderer
      setReady(true)
    }).catch(() => { if (!cancelled) setReady(false) })
    return () => { cancelled = true; renderer?.dispose(); scene.current = null }
  }, [preferenceReady, language])

  useEffect(() => { scene.current?.setFlavour(flavour) }, [flavour])
  useEffect(() => { scene.current?.setMotion(animateBottle) }, [animateBottle])
  useEffect(() => { scene.current?.setVolume(litres) }, [litres])

  useEffect(() => {
    const element = hero.current
    if (!element) return
    let onScreen = false
    const update = () => setInView(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= .2
      update()
    }, { threshold: .2 })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(() => {
      if (!document.hidden) setFlavour(flavours[(index + 1) % flavours.length])
    }, slideDuration)
    return () => window.clearTimeout(timer)
  }, [rotating, index, litres, addition])

  function addToCrate() {
    setCrate(items => {
      const existing = items.find(item => item.flavour === flavour && item.litres === litres)
      return existing
        ? items.map(item => item === existing ? { ...item, count: item.count + 1 } : item)
        : [...items, { flavour, litres, count: 1 }]
    })
    setAddition(n => n + 1)
    setAnnouncement(t(`Added ${volumeLabel(litres)} ${milk.name}. ${count + 1} in your crate.`, `${milk.name} ${volumeLabel(litres)} சேர்க்கப்பட்டது. கூடையில் ${count + 1}.`))
  }

  return (
    <section ref={hero} className="milk-hero" data-flavour={flavour} data-ready={ready} data-motion={motion === null ? 'initialising' : motion ? 'playing' : 'paused'} aria-labelledby="hero-heading"
      onPointerOver={event => setOverControl(event.pointerType === 'mouse' && !!(event.target as Element).closest('button, a'))}
      onPointerLeave={() => setOverControl(false)}
      onPointerDown={event => { if ((event.target as Element).closest('button, a')) setOverControl(true) }}
      onPointerUp={event => { if (event.pointerType !== 'mouse') setOverControl(false) }}
      onPointerCancel={() => setOverControl(false)}
      onFocus={event => setKeyboardFocus(event.target.matches(':focus-visible'))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false) }}>
      <div className="pour-stage">
        <div className="pour-intro"><p className="pour-location"><MapPin size={13} /> {t("Thanjavur, Tamil Nadu", "தஞ்சாவூர், தமிழ்நாடு")}</p>
          <h1 id="hero-heading">Karaimeendar<br /><em>{t("Paalpannai", "பால் பண்ணை")}</em></h1>
          <p className="pour-description">{milk.description}</p>
        </div>
        <div className="volume-picker"><span>{t("Requested volume", "தேவையான அளவு")}</span>
          <div role="group" aria-label={t("Requested volume", "தேவையான அளவு")}>{volumes.map(size =>
            <button type="button" aria-pressed={litres === size} key={size} onClick={() => setLitres(size)}>{volumeLabel(size)}</button>
          )}</div>
        </div>
        <div key={`${flavour}-${ready}`} className="pour-words">
           {language === 'ta' ? <>
            <span className="cream-word cream-left tamil-word" aria-hidden="true"><span>{{ cow: 'பசும்', rose: 'ரோஸ்', badam: 'பாதாம்' }[flavour]}</span></span>
            <span className="cream-word cream-right tamil-word" aria-hidden="true"><span>பால்</span></span>
          </> : <><CreamWord word={flavour.toUpperCase()} side="left" /><CreamWord word="MILK" side="right" /></>}
        </div>
        <div className="pour-ground" />
        <div className="pour-model" role="img" aria-label={t(`Illustration of a Karaimeendar Dairy ${milk.name} bottle in a milk splash`, `பால் துளிகளுக்கு நடுவே Karaimeendar ${milk.name} பாட்டில்`)}>
          <div className="still-bottle" style={{ '--bottle-scale': litres === 1 ? 1 : litres === 2 ? 1.14 : .82 } as CSSProperties}><BottleFallback flavour={flavour} /></div>
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        {intro && motion !== false && <div onAnimationEnd={event => { if (event.target === event.currentTarget) setIntro(false) }} className="opening-drop" aria-hidden="true"><i /></div>}
      </div>
      <div className="pour-controls">
        <div className="pour-feature">
          <span className="pour-caption">{t("Featured milk", "சிறப்புப் பால்")} <b>0{index + 1} / 03</b></span>
          <div className="flavour-stepper"><button aria-label={t("Previous milk", "முந்தைய பால் வகை")} onClick={() => setFlavour(flavours[(index + flavours.length - 1) % flavours.length])}><ArrowLeft /></button>
            <strong aria-live={rotating ? 'off' : 'polite'}>{milk.name}</strong>
            <button aria-label={t("Next milk", "அடுத்த பால் வகை")} onClick={() => setFlavour(flavours[(index + 1) % flavours.length])}><ArrowRight /></button></div>
        </div>
        <button className="pour-story" onClick={() => onStory(`${flavour}-milk`)}><Play size={15} fill="currentColor" /> {t("Watch the story", "படக்கதையைக் காண்க")}</button>
        <div className="pour-order">
          <button className="add-crate" onClick={addToCrate}><Plus size={18} /> {t("Add to crate", "கூடையில் சேர்க்க")} <span className="volume-window"><span key={litres}>{volumeLabel(litres)}</span></span></button>
          <button className="open-crate" onClick={() => { dialog.current?.showModal(); setCrateOpen(true) }} aria-label={t(`View enquiry crate, ${count} ${count === 1 ? 'item' : 'items'}`, `கூடையைக் காண்க, ${count} பொருட்கள்`)}><ShoppingBasket size={21} /><span>{count}</span>
            {addition > 0 && <i key={addition} className="crate-drop" aria-hidden="true" />}</button>
        </div>
      </div>
      <div className="pour-footer"><a href={catalogueHref}><ArrowDown size={14} /> {t("Explore our products", "பொருட்களைக் காண்க")}</a>
        <button type="button" onClick={() => setMotion(!motion)} aria-label={motion ? t("Pause hero animations", "அசைவுகளை இடைநிறுத்து") : t("Play hero animations", "அசைவுகளை இயக்கு")}>{motion ? <Pause size={12} /> : <Play size={12} />} {motion ? t("Pause motion", "அசைவை நிறுத்து") : t("Play motion", "அசைவை இயக்கு")}</button>
      </div>
      <span className="sr-only" role="status">{announcement}</span>
      <dialog className="enquiry-crate" ref={dialog} onClose={() => setCrateOpen(false)} aria-labelledby="crate-heading">
        <div className="crate-heading"><h2 id="crate-heading">{t("Your milk crate", "உங்கள் பால் கூடை")}</h2><button aria-label={t("Close crate", "கூடையை மூடு")} onClick={() => dialog.current?.close()}><X size={21} /></button></div>
        {crate.length ? <><p>{t("Ask the dairy about availability, pack sizes and prices.", "இருப்பு, பாக்கெட் அளவுகள் மற்றும் விலையைக் கடையில் கேளுங்கள்.")}</p><ul>
          {crate.map(item => <li key={`${item.flavour}-${item.litres}`}><span><strong>{milkFlavours[item.flavour].name}</strong><small>{item.count} × {volumeLabel(item.litres)} {t("requested", "தேவை")}</small></span>
            <button aria-label={t(`Remove ${volumeLabel(item.litres)} ${milkFlavours[item.flavour].name}`, `${milkFlavours[item.flavour].name} ${volumeLabel(item.litres)} நீக்கு`)} onClick={() => setCrate(items => items.filter(entry => entry !== item))}>{t("Remove", "நீக்கு")}</button></li>)}
        </ul><a className="button-primary" href={enquiryUrl(request, language)} target="_blank" rel="noreferrer">{t("Enquire on WhatsApp", "வாட்ஸ்ஆப்பில் கேட்க")} <ArrowUpRight size={16} /></a></> :
        <p>{t("Your crate is empty. Choose a milk and add it to start an enquiry.", "உங்கள் கூடை காலியாக உள்ளது. ஒரு பால் வகையைத் தேர்ந்தெடுத்துக் கூடையில் சேருங்கள்.")}</p>}
      </dialog>
    </section>
  )
}

function BottleFallback({ flavour }: { flavour: MilkFlavour }) {
  const { language, t } = useStorefrontLanguage()
  const milk = flavoursFor(language)[flavour]
  return (
    <svg className="bottle-fallback" viewBox="0 0 400 600" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bottle-glass"><stop stopColor="#c8c6bc" /><stop offset=".18" stopColor={milk.milk} /><stop offset=".45" stopColor={milk.milk} /><stop offset=".86" stopColor="#e5dfd2" /><stop offset="1" stopColor={milk.milk} /></linearGradient>
        <linearGradient id="bottle-rim"><stop stopColor="#afb3b0" /><stop offset=".28" stopColor="white" /><stop offset=".78" stopColor="#d5d8d5" /><stop offset="1" stopColor="#8f928f" /></linearGradient>
        <pattern id="cap-ribs" width="3" height="5" patternUnits="userSpaceOnUse"><path d="M1 0v5" stroke="white" strokeOpacity=".13" /></pattern>
      </defs>
      <g transform="rotate(-2 200 300)">
        <path d="M170 92h60v65c0 28 49 42 49 95v253c0 17-11 27-27 27H148c-16 0-27-10-27-27V252c0-53 49-67 49-95V92Z" fill="url(#bottle-glass)" stroke="#e5e2d8" strokeWidth="2" />
        <rect x="165" y="69" width="70" height="38" rx="6" fill={flavour === 'cow' ? '#243240' : milk.colour} />
        <rect x="165" y="69" width="70" height="38" rx="6" fill="url(#cap-ribs)" />
        <rect x="166" y="108" width="68" height="8" rx="4" fill="url(#bottle-rim)" />
        <image crossOrigin="anonymous" href={logo} x="172" y="260" width="56" height="56" />
        <g fill="#26333c" textAnchor="middle">
          <text x="200" y="340" fontFamily="Georgia, serif" fontWeight="bold" fontSize="18">Karaimeendar</text>
          <text x="200" y="357" fontFamily="sans-serif" fontWeight="bold" fontSize="9" letterSpacing="3">{t("DAIRY", "பால் பண்ணை")}</text>
          <path d="M167 368h66" stroke="#26333c" />
          <text x="200" y="393" fontFamily="sans-serif" fontWeight="bold" fontSize="16">{milk.name.toUpperCase()}</text>
          <text x="200" y="413" fontFamily="sans-serif" fontSize="7" letterSpacing="2">{t("THANJAVUR", "தஞ்சாவூர்")}</text>
        </g>
      </g>
    </svg>
  )
}

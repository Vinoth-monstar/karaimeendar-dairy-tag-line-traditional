import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play, Sparkles } from 'lucide-react'
import { enquiryUrl } from '@/data/products'
import { milkFlavours } from '@/data/milk-flavours'
import type { MilkFlavour } from '@/data/milk-flavours'
import type { createMilkScene } from '@/lib/milk-scene'

type Props = { onStory: (id: string) => void; catalogueHref: string }
const flavours: MilkFlavour[] = ['cow', 'rose', 'badam']
const productIds = { cow: 'cow-milk', rose: 'rose-milk', badam: 'badam-milk' }

export function MilkHero({ onStory, catalogueHref }: Props) {
  const [flavour, setFlavour] = useState<MilkFlavour>('cow')
  const [motion, setMotion] = useState(false)
  const [ready, setReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof createMilkScene> | null>(null)
  const current = useRef({ flavour, motion })
  current.current = { flavour, motion }
  const milk = milkFlavours[flavour]

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotion(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    let cancelled = false
    let renderer: ReturnType<typeof createMilkScene> | undefined
    // Import after hydration: Workers SSR never creates a canvas or a graphics context.
    void import('@/lib/milk-scene').then(({ createMilkScene: create }) => {
      if (cancelled || !canvas.current) return
      renderer = create(canvas.current, () => { if (!cancelled) setReady(false) })
      renderer.setFlavour(current.current.flavour)
      renderer.setMotion(current.current.motion)
      scene.current = renderer
      setReady(true)
    }).catch(() => { if (!cancelled) setReady(false) })
    return () => { cancelled = true; renderer?.dispose(); scene.current = null }
  }, [])

  useEffect(() => { scene.current?.setFlavour(flavour) }, [flavour])
  useEffect(() => { scene.current?.setMotion(motion) }, [motion])

  return (
    <section className="milk-hero" data-flavour={flavour} data-motion={motion ? 'playing' : 'paused'} aria-labelledby="hero-heading">
      <div className="hero-intro">
        <p className="hero-kicker"><span /> ROOTED IN THANJAVUR</p>
        <h1 id="hero-heading">A little tradition.<br /><em>A lot of goodness.</em></h1>
        <p>Your morning cup. Your favourite treat.<br />The familiar tastes that feel like home.</p>
      </div>

      <div className="hero-seal" aria-label="Traditional taste, pure quality"><Sparkles size={21} strokeWidth={1.3} /><span>TRADITIONAL<br />TASTE</span><span className="hero-seal-bottom">PURE QUALITY</span></div>
      <div className="hero-type" aria-hidden="true"><span>PURE</span><span>GOODNESS<span className="hero-type-dot">.</span></span></div>

      <div className="bottle-stage" data-ready={ready} role="img" aria-label={`Illustration of a Karaimeendar Dairy ${milk.name} bottle with a milk splash`}>
        <div className="bottle-shadow" />
        <BottleFallback flavour={flavour} />
        <canvas ref={canvas} className="bottle-canvas" aria-hidden="true" />
      </div>

      <div className="hero-bottom">
        <div className="hero-action">
          <a href={catalogueHref} className="button-primary hero-shop">Explore our products <ArrowUpRight size={18} /></a>
          <span>19 favourites. One neighbourhood dairy.</span>
        </div>
        <div className="flavour-picker">
          <span className="hero-kicker">PICK YOUR LITTLE JOY</span>
          <div className="flavour-options" role="group" aria-label="Milk flavour">
            {flavours.map((option) => <button key={option} type="button" aria-pressed={flavour === option} onClick={() => setFlavour(option)} className="flavour-option"><span className={`flavour-dot flavour-dot-${option}`} />{milkFlavours[option].name}</button>)}
          </div>
        </div>
      </div>

      <div className="hero-product" aria-live="polite" aria-atomic="true"><span className="hero-product-index">0{flavours.indexOf(flavour) + 1} / 03</span><span key={flavour} className="hero-product-name">{milk.name}<small>{milk.subtitle}</small></span><button type="button" className="round-arrow" onClick={() => onStory(productIds[flavour])} aria-label={`Watch ${milk.name} story`}><ArrowRight size={19} /></button></div>
      <div className="hero-footnote"><span>Bottle illustration · Packaging may vary</span>{ready && <button type="button" onClick={() => setMotion(!motion)} aria-label={motion ? 'Pause hero animations' : 'Play hero animations'} className="motion-toggle">{motion ? <Pause size={12} /> : <Play size={12} />}<span>{motion ? 'Pause motion' : 'Play motion'}</span></button>}</div>
      <a href={catalogueHref} className="hero-scroll" aria-label="Scroll to our products"><ArrowDown size={16} /></a>
      <a href={enquiryUrl(milk.name)} target="_blank" rel="noreferrer" className="hero-enquire">Enquire about {milk.name} <ArrowUpRight size={13} /></a>
    </section>
  )
}

function BottleFallback({ flavour }: { flavour: MilkFlavour }) {
  const milk = milkFlavours[flavour]
  return (
    <svg className="bottle-fallback" viewBox="0 0 400 600" fill="none" aria-hidden="true">
      <defs><linearGradient id="bottle-glass" x1="130" y1="250" x2="282" y2="250" gradientUnits="userSpaceOnUse"><stop stopColor="#dddcd7" /><stop offset=".2" stopColor={milk.milk} /><stop offset=".65" stopColor={milk.milk} /><stop offset="1" stopColor="#d5d6d3" /></linearGradient><linearGradient id="bottle-shine" x1="135" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity="0" /><stop offset=".5" stopColor="white" stopOpacity=".8" /><stop offset="1" stopColor="white" stopOpacity="0" /></linearGradient></defs>
      <g transform="rotate(-7 200 300)"><path d="M170 92h60v65c0 28 49 42 49 95v253c0 17-11 27-27 27H148c-16 0-27-10-27-27V252c0-53 49-67 49-95V92Z" fill="url(#bottle-glass)" stroke="#fff" strokeWidth="3" /><rect x="165" y="65" width="70" height="38" rx="9" fill={milk.colour} /><path d="M171 73h58m-58 7h58m-58 7h58m-58 7h58" stroke="white" strokeOpacity=".18" strokeWidth="2" /><path d="M122 272h156v211H122z" fill={milk.colour} /><path d="M123 281h154m-154 193h154" stroke="#f7f4e9" strokeWidth="1" /><circle cx="200" cy="310" r="12" fill="#f7f4e9" /><text x="200" y="349" textAnchor="middle" fill="#f7f4e9" fontFamily="sans-serif" fontWeight="800" fontSize="11">KARAIMEENDAR</text><text x="200" y="367" textAnchor="middle" fill="#f7f4e9" fontFamily="sans-serif" fontSize="8" letterSpacing="3">DAIRY</text><text x="200" y="408" textAnchor="middle" fill="#f7f4e9" fontFamily="Georgia, serif" fontWeight="bold" fontSize="29">{milk.name.split(' ')[0].toUpperCase()}</text><text x="200" y="440" textAnchor="middle" fill="#f7f4e9" fontFamily="Georgia, serif" fontWeight="bold" fontSize="29">MILK</text><text x="200" y="460" textAnchor="middle" fill="#f7f4e9" fontFamily="sans-serif" fontSize="6">TRADITIONAL TASTE · PURE QUALITY</text><path d="M147 248v254" stroke="url(#bottle-shine)" strokeWidth="19" strokeLinecap="round" /></g>
    </svg>
  )
}

import { useEffect, useState } from 'react'
import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Heart, Leaf, MapPin, Menu, MessageCircle, Milk, Phone, Play, X } from 'lucide-react'
import { ProductStory } from '@/components/ProductStory'
import { DairyQuestions } from '@/components/DairyQuestions'
import { MilkHero } from '@/components/MilkHero'
import { categories, directionsUrl, enquiryUrl, featuredIds, logo, products } from '@/data/products'
import type { Category, Product } from '@/data/products'

const defaults: { category: Category; full: boolean } = { category: 'all', full: false }
export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>) => ({
    category: categories.some((category) => category.id === search.category) ? search.category as Category : defaults.category,
    full: search.full === true || search.full === 'true',
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: DairyHome,
})

function DairyHome() {
  const search = Route.useSearch()
  const [menuOpen, setMenuOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const filtered = search.category === 'all' ? products : products.filter((product) => product.category === search.category)
  const visible = search.category === 'all' && !search.full ? featuredIds.map((id) => products.find((product) => product.id === id)!).filter(Boolean) : filtered
  useProductReveals(search.category, search.full)
  const navigation = [{ label: 'Home', hash: '' }, { label: 'Our Products', hash: 'products' }, { label: 'Our Story', hash: 'our-story' }, { label: 'Visit Us', hash: 'visit' }]

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="announcement-bar bg-navy text-white">
        <div className="page-width flex min-h-8 items-center justify-center gap-2 py-2 text-[10px] tracking-[0.08em] sm:justify-between">
          <span className="flex items-center gap-2"><Leaf size={11} className="text-lime" /> Traditional Taste <span className="text-white/50">•</span> Pure Quality</span>
          <span className="hidden items-center gap-1.5 sm:flex"><MapPin size={11} /> Proudly rooted in Thanjavur, Tamil Nadu</span>
        </div>
      </div>
      <header className="site-header relative z-30 bg-cream">
        <div className="page-width flex h-[88px] items-center justify-between gap-4">
          <Link to="/" search={defaults} className="flex min-w-0 items-center gap-2.5" aria-label="Karaimeendar Dairy home">
            <img crossOrigin="anonymous" src={logo} alt="Karaimeendar Dairy logo" width={60} height={60} className="size-13 shrink-0 rounded-full bg-white object-contain sm:size-[60px]" />
            <span className="min-w-0"><span className="block text-[15px] font-extrabold tracking-[0.025em] text-navy sm:text-[18px]">KARAIMEENDAR</span><span className="mt-0.5 block text-[10px] font-semibold tracking-[0.33em] text-muted">DAIRY <span className="ml-1 text-blue">—</span></span></span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
            {navigation.map((item) => <Link key={item.label} to="/" search={search} hash={item.hash} className={`nav-link ${item.hash === '' ? 'text-blue' : 'text-navy'}`}>{item.label}{item.hash === '' && <span className="mx-auto mt-1.5 block size-1 rounded-full bg-blue" />}</Link>)}
          </nav>
          <a href={enquiryUrl()} target="_blank" rel="noreferrer" className="button-primary hidden !min-h-11 !px-5 !text-xs sm:inline-flex"><MessageCircle size={15} /> Let's Talk <ArrowUpRight size={15} /></a>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-menu" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-transparent text-navy lg:hidden">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {menuOpen && <nav id="mobile-menu" aria-label="Mobile navigation" className="absolute left-0 right-0 top-full grid gap-1 border-b border-line bg-cream p-5 shadow-lg lg:hidden">{navigation.map((item) => <Link key={item.label} to="/" search={search} hash={item.hash} onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-sm font-semibold text-navy hover:bg-sand">{item.label}</Link>)}<a href="tel:+919843031867" className="button-primary mt-2"><Phone size={15} /> Call 98430 31867</a></nav>}
      </header>

      <main id="main-content">
        <MilkHero catalogueHref="#products" storyOpen={selected !== null} onStory={(id) => setSelected(products.find((product) => product.id === id) ?? products[0])} />

        <section className="values-strip border-b border-line" aria-label="Our values">
          <div className="page-width grid grid-cols-2 gap-x-5 gap-y-6 py-8 md:grid-cols-4">
            {[{ Icon: Milk, title: 'Everyday dairy goodness', text: 'Milk, curd, butter & more' }, { Icon: Leaf, title: 'Rooted in tradition', text: 'Familiar tastes, thoughtfully chosen' }, { Icon: Heart, title: 'For the whole family', text: 'Little joys for your everyday' }, { Icon: MapPin, title: 'Your neighbourhood dairy', text: 'At home in Thanjavur' }].map(({ Icon, title, text }, index) => <div key={title} className={`flex min-w-0 items-center gap-3 ${index > 0 ? 'md:border-l md:border-navy/10 md:pl-7' : ''}`}><Icon className="shrink-0 text-blue" size={26} strokeWidth={1.4} /><div className="min-w-0"><h2 className="text-[10px] font-bold text-navy sm:text-[11px]">{title}</h2><p className="mt-1 text-[9px] leading-relaxed text-muted sm:text-[10px]">{text}</p></div></div>)}
          </div>
        </section>

        <section id="products" className="page-width collection-section scroll-mt-6 py-16 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="eyebrow"><span className="h-px w-6 bg-blue" /> THE GOODNESS COLLECTION · ALL 19 FAVOURITES</p><h2 className="mt-4 font-display text-[37px] leading-tight tracking-[-0.02em] text-navy sm:text-[44px]">Milk &amp; dairy <em className="font-normal text-blue">in Thanjavur.</em></h2></div>
            <p className="max-w-[250px] pb-1 text-xs leading-6 text-muted">Karaimeendar Paalpannai is a dairy shop on West Vandikkara Street. Browse our milk, curd, cow milk ghee and traditional sweets.</p>
          </div>
          <div className="mt-8 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
            <nav className="flex min-w-0 flex-wrap gap-2" aria-label="Product categories">
              {categories.map((category) => <Link key={category.id} to="/" search={{ category: category.id, full: search.full }} hash="products" aria-current={category.id === search.category ? 'page' : undefined} className={`category-tab ${category.id === search.category ? 'bg-navy text-white' : 'border-line bg-transparent text-muted hover:border-navy/40 hover:text-navy'}`}>{category.shortName}<span className={category.id === search.category ? 'text-white/65' : 'text-muted'}>{category.id === 'all' ? products.length : products.filter((product) => product.category === category.id).length}</span></Link>)}
            </nav>
            <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted"><Play size={11} className="text-blue" /> Tap a product. Watch its story.</span>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-9">
            {visible.map((product, index) => <ProductCard key={product.id} product={product} index={index} onSelect={setSelected} />)}
          </div>
          {search.category === 'all' && <div className="mt-10 flex flex-col items-center gap-3"><Link to="/" search={{ category: 'all', full: !search.full }} hash="products" className="button-outline">{search.full ? 'Show Our Favourites' : 'Discover All 19 Products'}{search.full ? <ArrowRight size={15} /> : <ChevronDown size={15} />}</Link><p className="text-[10px] text-muted">Showing {visible.length} of 19 everyday favourites</p></div>}
          <p className="mt-7 text-center text-[10px] leading-5 text-muted">Product imagery is illustrative. Please contact us for current prices, pack sizes and availability.</p>
          <p className="mt-4 text-center"><Link to="/dairy-products" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue underline underline-offset-4">Full dairy catalogue in English and Tamil <ArrowRight size={15} /></Link></p>
        </section>

        <section className="promise-strip overflow-hidden border-y border-line py-8" aria-label="Our promise"><div className="page-width flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-display text-xl text-navy/85 sm:justify-between sm:text-2xl"><span>Traditional taste</span><span className="text-[#879965]">✳</span><span>Everyday goodness</span><span className="text-[#879965]">✳</span><span>Pure quality</span><span className="hidden text-[#879965] sm:block">✳</span><span className="hidden sm:block">From our home to yours</span></div></section>

        <section id="our-story" className="page-width roots-section grid scroll-mt-8 items-center gap-10 py-16 sm:py-24 lg:grid-cols-[0.95fr_1fr] lg:gap-20">
          <div data-reveal className="relative max-w-[500px]">
            <div className="aspect-[1.1] overflow-hidden rounded-[12px_90px_12px_12px] bg-sand"><img src={products[7].image} alt="Traditional cow milk ghee in a glass jar with a brass spoon" loading="lazy" className="h-full w-full object-cover" /></div>
            <div className="absolute -bottom-5 right-5 flex items-center gap-3 rounded-lg border border-line bg-cream px-5 py-4 shadow-sm"><Heart size={26} strokeWidth={1.4} className="text-blue" /><p className="font-display text-lg leading-snug text-navy">Familiar flavours.<br /><em>Lasting memories.</em></p></div>
          </div>
          <div data-reveal className="min-w-0 pt-2"><p className="eyebrow"><span className="h-px w-6 bg-blue" /> OUR ROOTS, OUR GOODNESS</p><h2 className="mt-5 font-display text-[38px] leading-[1.13] tracking-tight text-navy sm:text-[46px]">Some things are best<br /><em className="font-normal text-blue">kept traditional.</em></h2><p className="mt-5 max-w-[440px] text-sm leading-7 text-muted">The first cup of the morning. A spoonful of ghee over warm rice. A little palkova shared with someone you love.</p><p className="mt-3 max-w-[440px] text-sm leading-7 text-muted">Karaimeendar Dairy is also known locally as Karaimeendar Paal Pannai. Alongside milk and curd, our Thanjavur shop carries the ghee, palkova and homemade essentials you’ll find in our catalogue.</p><div className="mt-6 grid gap-3 text-xs font-semibold text-navy">{['Traditional Taste • Pure Quality', 'Dairy favourites & homemade essentials', 'Find us on West Vandikkara Street, Thanjavur'].map((text) => <p key={text} className="flex items-start gap-2.5"><Check size={15} className="shrink-0 text-[#62784b]" />{text}</p>)}</div><Link to="/" search={search} hash="visit" className="mt-7 inline-flex items-center gap-2 border-b border-navy/30 pb-1.5 text-xs font-bold text-navy hover:text-blue">Come Say Hello <ArrowUpRight size={15} /></Link></div>
        </section>

        <DairyQuestions path="/" />

        <section id="visit" className="visit-section scroll-mt-8 bg-navy text-white">
          <div className="page-width grid gap-10 py-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-16">
            <div><p className="eyebrow !text-[#bcd393]"><MapPin size={13} /> YOUR NEIGHBOURHOOD DAIRY</p><h2 className="mt-4 font-display text-[39px] leading-tight sm:text-[47px]">Visit our paalpannai<br /><em className="font-normal text-[#d4dfb6]">in Thanjavur.</em></h2><p className="mt-5 max-w-[350px] text-xs leading-6 text-white/65">Coming from within about 60 km of Thanjavur (Tanjore)? If you’re travelling from Thiruvaiyaru, Papanasam, Kumbakonam or Tiruchirappalli (Trichy), call ahead for today’s stock. For delivery enquiries, share your locality with the shop.</p><a href={enquiryUrl()} target="_blank" rel="noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-white px-5 text-xs font-bold text-navy transition hover:bg-[#e8eedc]"><MessageCircle size={16} /> Let's Chat on WhatsApp <ArrowUpRight size={15} /></a></div>
            <div className="grid min-w-0 gap-6 sm:grid-cols-2 sm:gap-x-8 lg:pt-5">
              <div className="min-w-0 border-b border-white/15 pb-5"><span className="contact-label">COME VISIT</span><address className="mt-3 text-xs not-italic leading-6 text-white/85">36/2341, West Vandikkara Street,<br />Thanjavur – 613001,<br />Tamil Nadu.</address><a href={directionsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-[#d4dfb6] hover:text-white">Get Directions <ArrowUpRight size={14} /></a></div>
              <div className="min-w-0 border-b border-white/15 pb-5"><span className="contact-label">GIVE US A CALL</span><a href="tel:+919843031867" className="mt-3 block text-xl font-semibold tracking-wide text-white hover:text-[#d4dfb6]">9843031867</a><a href="tel:+919943462059" className="mt-2 block text-xl font-semibold tracking-wide text-white hover:text-[#d4dfb6]">9943462059</a><p className="mt-3 text-[10px] text-white/60">A friendly hello is always welcome.</p></div>
              <div className="min-w-0 sm:col-span-2"><span className="contact-label">WRITE TO US</span><a href="mailto:karaimeendar1960@gmail.com" className="mt-3 flex flex-wrap items-center gap-2 break-all text-sm font-medium text-white hover:text-[#d4dfb6]">karaimeendar1960@gmail.com <ArrowUpRight size={15} className="shrink-0" /></a></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-cream">
        <div className="page-width flex flex-col items-center justify-between gap-6 py-9 sm:flex-row">
          <Link to="/" search={defaults} className="flex items-center gap-3"><img crossOrigin="anonymous" src={logo} alt="Karaimeendar Dairy" width={43} height={43} loading="lazy" className="size-11 rounded-full bg-white object-contain" /><span><span className="block text-[13px] font-extrabold tracking-wide text-navy">KARAIMEENDAR DAIRY</span><span className="mt-1 block text-[10px] text-muted">Traditional Taste • Pure Quality</span></span></Link>
          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-6 text-[11px] font-semibold text-muted"><Link to="/" search={search} hash="products" className="hover:text-blue">Our Products</Link><Link to="/" search={search} hash="our-story" className="hover:text-blue">Our Story</Link><Link to="/" search={search} hash="visit" className="hover:text-blue">Contact Us</Link></nav>
          <Link to="/" search={search} hash="" className="flex size-9 items-center justify-center rounded-full border border-line bg-transparent text-navy hover:bg-sand" aria-label="Back to top"><ArrowDown size={15} className="rotate-180" /></Link>
        </div>
        <div className="page-width flex flex-col items-center justify-between gap-2 border-t border-line py-5 text-center text-[9px] text-muted sm:flex-row"><p>© Karaimeendar Dairy. All rights reserved.</p><p>From Thanjavur, with a little love. <Heart size={9} className="ml-1 inline text-blue" /></p></div>
      </footer>
      {selected && <ProductStory key={selected.id} product={selected} onClose={() => setSelected(null)} onSelect={setSelected} />}
    </>
  )
}

function ProductCard({ product, index, onSelect }: { product: Product; index: number; onSelect: (product: Product) => void }) {
  const category = categories.find((item) => item.id === product.category)
  return (
    <button data-reveal style={{ transitionDelay: `${index % 4 * 45}ms` }} type="button" onClick={() => onSelect(product)} className="product-card group min-w-0 bg-transparent text-left text-navy" aria-label={`Watch ${product.name} product story`}>
      <div className="product-photo relative aspect-[1/1.08] overflow-hidden rounded-[16px] bg-sand">
        <img src={product.image} alt={product.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055] group-focus-visible:scale-[1.055]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/85 px-2 py-1 text-[7px] font-bold tracking-[0.1em] text-navy backdrop-blur-sm"><span className="size-1 rounded-full bg-blue" /> 12 SECOND STORY</span>
        <span className="absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full bg-white text-navy shadow-sm transition group-hover:scale-110 group-hover:bg-blue group-hover:text-white"><Play size={12} fill="currentColor" className="ml-0.5" /></span>
      </div>
      <div className="px-0.5 pt-3.5"><p className="text-[8px] font-semibold uppercase tracking-[0.11em] text-muted">{category?.name}</p><div className="mt-1.5 flex items-start justify-between gap-2"><h3 className="text-[15px] font-bold leading-[1.5] text-navy transition group-hover:text-blue sm:text-[14px]">{product.name}</h3><ArrowUpRight size={15} className="mt-0.5 shrink-0 text-navy/65 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue" /></div><p className="mt-1.5 text-[10px] leading-5 text-muted">{product.note}</p></div>
    </button>
  )
}

/** Server HTML stays visible. Only hydrated, off-screen elements receive an entrance animation. */
function useProductReveals(category: Category, full: boolean) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const elements = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending')
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: 0.08 })
    for (const element of elements) {
      if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add('reveal-pending')
      observer.observe(element)
    }
    return () => { observer.disconnect(); elements.forEach((element) => element.classList.remove('reveal-pending')) }
  }, [category, full])
}

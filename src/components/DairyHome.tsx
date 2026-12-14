import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Heart, Leaf, MapPin, Menu, MessageCircle, Milk, Phone, Play, X } from 'lucide-react'
import { ProductStory } from '@/components/ProductStory'
import { DairyQuestions } from '@/components/DairyQuestions'
import { MilkHero } from '@/components/MilkHero'
import { directionsUrl, enquiryUrl, featuredIds, logo } from '@/data/products'
import type { Category, Product } from '@/data/products'

import { defaults } from '@/data/home-search'
import { categoriesFor, productsFor } from '@/data/local-products'
import { LanguageSwitch, useStorefrontLanguage } from '@/components/StorefrontLanguage'

export function DairyHome({ search }: { search: typeof defaults }) {
  const { language, t, home, catalogue } = useStorefrontLanguage()
  const products = productsFor(language)
  const categories = categoriesFor(language)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const filtered = search.category === 'all' ? products : products.filter((product) => product.category === search.category)
  const visible = search.category === 'all' && !search.full ? featuredIds.map((id) => products.find((product) => product.id === id)!).filter(Boolean) : filtered
  useProductReveals(search.category, search.full)
  const navigation = [{ label: t("Home", "முகப்பு"), hash: '' }, { label: t("Our Products", "பொருட்கள்"), hash: 'products' }, { label: t("Our Story", "எங்களைப் பற்றி"), hash: 'our-story' }, { label: t("Visit Us", "முகவரி"), hash: 'visit' }]

  return (
    <>
      <a href="#main-content" className="skip-link">{t("Skip to content", "உள்ளடக்கத்திற்குச் செல்க")}</a>
      <div className="announcement-bar bg-navy text-white">
        <div className="page-width flex min-h-8 items-center justify-between gap-3 text-[10px] tracking-[0.08em]">
          <span className="flex items-center gap-2"><Leaf size={11} className="text-lime" /> {t("Traditional Taste", "பாரம்பரிய சுவை")} <span className="text-white/50">•</span> {t("Pure Quality", "தூய தரம்")}</span>
          <span className="hidden items-center gap-1.5 sm:flex"><MapPin size={11} /> {t("Proudly rooted in Thanjavur, Tamil Nadu", "தஞ்சாவூர், தமிழ்நாடு")}</span>
          <LanguageSwitch />
        </div>
      </div>
      <header className="site-header relative z-30 bg-cream">
        <div className="page-width flex h-[88px] items-center justify-between gap-4">
          <Link to={home} search={defaults} className="flex min-w-0 items-center gap-2.5" aria-label={t("Karaimeendar Dairy home", "Karaimeendar பால் பண்ணை முகப்பு")}>
            <img crossOrigin="anonymous" src={logo} alt={t("Karaimeendar Dairy logo", "Karaimeendar பால் பண்ணை சின்னம்")} width={60} height={60} className="size-13 shrink-0 rounded-full bg-white object-contain sm:size-[60px]" />
            <span className="min-w-0"><span className="block text-[15px] font-extrabold tracking-[0.025em] text-navy sm:text-[18px]">{t("KARAIMEENDAR", "Karaimeendar")}</span><span className="brand-subtitle mt-0.5 block text-[10px] font-semibold tracking-[0.33em] text-muted">{t("DAIRY", "பால் பண்ணை")} <span className="ml-1 text-blue">—</span></span></span>
          </Link>
          <nav aria-label={t("Main navigation", "முதன்மைப் பட்டி")} className="hidden items-center gap-8 lg:flex">
            {navigation.map((item) => <Link key={item.label} to={home} search={search} hash={item.hash} className={`nav-link ${item.hash === '' ? 'text-blue' : 'text-navy'}`}>{item.label}{item.hash === '' && <span className="mx-auto mt-1.5 block size-1 rounded-full bg-blue" />}</Link>)}
          </nav>
          <a href={enquiryUrl(undefined, language)} target="_blank" rel="noreferrer" className="button-primary hidden !min-h-11 !px-5 !text-xs sm:inline-flex"><MessageCircle size={15} /> {t("Let's Talk", "தொடர்புகொள்ள")} <ArrowUpRight size={15} /></a>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? t("Close menu", "பட்டியை மூடு") : t("Open menu", "பட்டியைத் திற")} aria-expanded={menuOpen} aria-controls="mobile-menu" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-transparent text-navy lg:hidden">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {menuOpen && <nav id="mobile-menu" aria-label={t("Mobile navigation", "வழிசெலுத்தல்")} className="absolute left-0 right-0 top-full grid gap-1 border-b border-line bg-cream p-5 shadow-lg lg:hidden">{navigation.map((item) => <Link key={item.label} to={home} search={search} hash={item.hash} onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-sm font-semibold text-navy hover:bg-sand">{item.label}</Link>)}<a href="tel:+919843031867" className="button-primary mt-2"><Phone size={15} /> {t("Call 98430 31867", "அழைக்க 98430 31867")}</a></nav>}
      </header>

      <main id="main-content">
        <MilkHero catalogueHref="#products" storyOpen={selected !== null} onStory={(id) => setSelected(products.find((product) => product.id === id) ?? products[0])} />

        <section className="values-strip border-b border-line" aria-label={t("Our values", "எங்கள் சிறப்புகள்")}>
          <div className="page-width grid grid-cols-2 gap-x-5 gap-y-6 py-8 md:grid-cols-4">
            {[{ Icon: Milk, title: t("Everyday dairy goodness", "அன்றாடப் பால் பொருட்கள்"), text: t("Milk, curd, butter & more", "பால், தயிர், வெண்ணெய்") }, { Icon: Leaf, title: t("Rooted in tradition", "மரபின் சுவை"), text: t("Familiar tastes, thoughtfully chosen", "பழகிய சுவைகள்") }, { Icon: Heart, title: t("For the whole family", "குடும்பத்திற்காக"), text: t("Little joys for your everyday", "அன்றாட உணவுக்கு") }, { Icon: MapPin, title: t("Your neighbourhood dairy", "உங்கள் ஊர் பால் பண்ணை"), text: t("At home in Thanjavur", "தஞ்சாவூரில்") }].map(({ Icon, title, text }, index) => <div key={title} className={`flex min-w-0 items-center gap-3 ${index > 0 ? 'md:border-l md:border-navy/10 md:pl-7' : ''}`}><Icon className="shrink-0 text-blue" size={26} strokeWidth={1.4} /><div className="min-w-0"><h2 className="text-[10px] font-bold text-navy sm:text-[11px]">{title}</h2><p className="mt-1 text-[9px] leading-relaxed text-muted sm:text-[10px]">{text}</p></div></div>)}
          </div>
        </section>

        <section id="products" className="page-width collection-section scroll-mt-6 py-16 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="eyebrow"><span className="h-px w-6 bg-blue" /> {t("THE GOODNESS COLLECTION · ALL 19 FAVOURITES", "எங்கள் 19 பொருட்கள்")}</p><h2 className="mt-4 font-display text-[37px] leading-tight tracking-[-0.02em] text-navy sm:text-[44px]">{t("Milk & dairy ", "பாலும் பால் பொருட்களும் ")}<em className="font-normal text-blue">{t("in Thanjavur.", "தஞ்சாவூரில்.")}</em></h2></div>
            <p className="max-w-[250px] pb-1 text-xs leading-6 text-muted">{t("Karaimeendar Paalpannai is a dairy shop on West Vandikkara Street. Browse our milk, curd, cow milk ghee and traditional sweets.", "மேற்கு வண்டிக்காரத் தெருவில் உள்ள Karaimeendar பால் பண்ணையில் பால், தயிர், பசுநெய் மற்றும் பால் இனிப்புகளைப் பாருங்கள்.")}</p>
          </div>
          <div className="mt-8 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
            <nav className="flex min-w-0 flex-wrap gap-2" aria-label={t("Product categories", "பொருள் வகைகள்")}>
              {categories.map((category) => <Link key={category.id} to={home} search={{ category: category.id, full: search.full }} hash="products" aria-current={category.id === search.category ? 'page' : undefined} className={`category-tab ${category.id === search.category ? 'bg-navy text-white' : 'border-line bg-transparent text-muted hover:border-navy/40 hover:text-navy'}`}>{category.shortName}<span className={category.id === search.category ? 'text-white/65' : 'text-muted'}>{category.id === 'all' ? products.length : products.filter((product) => product.category === category.id).length}</span></Link>)}
            </nav>
            <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted"><Play size={11} className="text-blue" /> {t("Tap a product. Watch its story.", "பொருளைத் தொட்டு அதன் படக்கதையைப் பாருங்கள்.")}</span>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-9">
            {visible.map((product, index) => <ProductCard key={product.id} product={product} index={index} onSelect={setSelected} />)}
          </div>
          {search.category === 'all' && <div className="mt-10 flex flex-col items-center gap-3"><Link to={home} search={{ category: 'all', full: !search.full }} hash="products" className="button-outline">{search.full ? t("Show Our Favourites", "தேர்ந்தெடுத்த பொருட்கள்") : t("Discover All 19 Products", "19 பொருட்களையும் காண்க")}{search.full ? <ArrowRight size={15} /> : <ChevronDown size={15} />}</Link><p className="text-[10px] text-muted">{t(`Showing ${visible.length} of 19 everyday favourites`, `19 பொருட்களில் ${visible.length} காட்டப்படுகின்றன`)}</p></div>}
          <p className="mt-7 text-center text-[10px] leading-5 text-muted">{t("Product imagery is illustrative. Please contact us for current prices, pack sizes and availability.", "படங்கள் விளக்கத்திற்காக. இன்றைய விலை, இருப்பு மற்றும் பாக்கெட் அளவுகளுக்குக் கடையைத் தொடர்புகொள்ளுங்கள்.")}</p>
          <p className="mt-4 text-center"><Link to={catalogue} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue underline underline-offset-4">{t("Full dairy catalogue in English and Tamil", "முழுப் பொருள் பட்டியல்")} <ArrowRight size={15} /></Link></p>
        </section>

        <section className="promise-strip overflow-hidden border-y border-line py-8" aria-label={t("Our promise", "எங்கள் உறுதி")}><div className="page-width flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-display text-xl text-navy/85 sm:justify-between sm:text-2xl"><span>{t("Traditional taste", "பாரம்பரிய சுவை")}</span><span className="text-[#879965]">✳</span><span>{t("Everyday goodness", "அன்றாட உணவு")}</span><span className="text-[#879965]">✳</span><span>{t("Pure quality", "தூய தரம்")}</span><span className="hidden text-[#879965] sm:block">✳</span><span className="hidden sm:block">{t("From our home to yours", "எங்கள் இல்லத்திலிருந்து உங்களுக்கு")}</span></div></section>

        <section id="our-story" className="page-width roots-section grid scroll-mt-8 items-center gap-10 py-16 sm:py-24 lg:grid-cols-[0.95fr_1fr] lg:gap-20">
          <div data-reveal className="relative max-w-[500px]">
            <div className="aspect-[1.1] overflow-hidden rounded-[12px_90px_12px_12px] bg-sand"><img src={products[7].image} alt={t("Traditional cow milk ghee in a glass jar with a brass spoon", "பித்தளைக் கரண்டிக்கு அருகில் கண்ணாடி ஜாடியில் பசுநெய்")} loading="lazy" className="h-full w-full object-cover" /></div>
            <div className="absolute -bottom-5 right-5 flex items-center gap-3 rounded-lg border border-line bg-cream px-5 py-4 shadow-sm"><Heart size={26} strokeWidth={1.4} className="text-blue" /><p className="font-display text-lg leading-snug text-navy">{t("Familiar flavours.", "பழகிய சுவைகள்.")}<br /><em>{t("Lasting memories.", "நிலைக்கும் நினைவுகள்.")}</em></p></div>
          </div>
          <div data-reveal className="min-w-0 pt-2"><p className="eyebrow"><span className="h-px w-6 bg-blue" /> {t("OUR ROOTS, OUR GOODNESS", "எங்கள் கதை")}</p><h2 className="mt-5 font-display text-[38px] leading-[1.13] tracking-tight text-navy sm:text-[46px]">{t("Some things are best", "சில சுவைகள்")}<br /><em className="font-normal text-blue">{t("kept traditional.", "மரபில் நிலைத்தவை.")}</em></h2><p className="mt-5 max-w-[440px] text-sm leading-7 text-muted">{t("The first cup of the morning. A spoonful of ghee over warm rice. A little palkova shared with someone you love.", "காலையில் முதல் காபி. சூடான சாதத்தில் ஒரு கரண்டி நெய். அன்பானவருடன் பகிர்ந்து உண்ணப் பால்கோவா.")}</p><p className="mt-3 max-w-[440px] text-sm leading-7 text-muted">{t("Karaimeendar Dairy is also known locally as Karaimeendar Paal Pannai. Alongside milk and curd, our Thanjavur shop carries the ghee, palkova and homemade essentials you’ll find in our catalogue.", "தஞ்சாவூரில் Karaimeendar Dairy என்று அறியப்படும் எங்கள் பால் பண்ணையில் பால், தயிர், நெய், பால்கோவா மற்றும் வீட்டுத் தயாரிப்புகள் கிடைக்கின்றன.")}</p><div className="mt-6 grid gap-3 text-xs font-semibold text-navy">{[t("Traditional Taste • Pure Quality", "பாரம்பரிய சுவை • தூய தரம்"), t("Dairy favourites & homemade essentials", "பால் பொருட்களும் வீட்டுத் தயாரிப்புகளும்"), t("Find us on West Vandikkara Street, Thanjavur", "தஞ்சாவூர் மேற்கு வண்டிக்காரத் தெருவில் எங்கள் கடை")].map((text) => <p key={text} className="flex items-start gap-2.5"><Check size={15} className="shrink-0 text-[#62784b]" />{text}</p>)}</div><Link to={home} search={search} hash="visit" className="mt-7 inline-flex items-center gap-2 border-b border-navy/30 pb-1.5 text-xs font-bold text-navy hover:text-blue">{t("Come Say Hello", "கடைக்கு வாருங்கள்")} <ArrowUpRight size={15} /></Link></div>
        </section>

        <DairyQuestions path={home} />

        <section id="visit" className="visit-section scroll-mt-8 bg-navy text-white">
          <div className="page-width grid gap-10 py-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-16">
            <div><p className="eyebrow !text-[#bcd393]"><MapPin size={13} /> {t("YOUR NEIGHBOURHOOD DAIRY", "உங்கள் ஊர் பால் பண்ணை")}</p><h2 className="mt-4 font-display text-[39px] leading-tight sm:text-[47px]">{t("Visit our paalpannai", "எங்கள் பால் பண்ணை")}<br /><em className="font-normal text-[#d4dfb6]">{t("in Thanjavur.", "தஞ்சாவூரில்.")}</em></h2><p className="mt-5 max-w-[350px] text-xs leading-6 text-white/65">{t("Coming from within about 60 km of Thanjavur (Tanjore)? If you’re travelling from Thiruvaiyaru, Papanasam, Kumbakonam or Tiruchirappalli (Trichy), call ahead for today’s stock. For delivery enquiries, share your locality with the shop.", "தஞ்சாவூரைச் சுற்றி சுமார் 60 கி.மீ. தொலைவில் உள்ள திருவையாறு, பாபநாசம், கும்பகோணம் அல்லது திருச்சியிலிருந்து வருகிறீர்களா? கிளம்பும் முன் அழைத்து இன்றைய இருப்பைக் கேட்டுக்கொள்ளுங்கள். வீட்டுக்கு விநியோகம் குறித்து அறிய உங்கள் பகுதியைச் சொல்லுங்கள்.")}</p><a href={enquiryUrl(undefined, language)} target="_blank" rel="noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-white px-5 text-xs font-bold text-navy transition hover:bg-[#e8eedc]"><MessageCircle size={16} /> {t("Let's Chat on WhatsApp", "வாட்ஸ்ஆப்பில் பேசுங்கள்")} <ArrowUpRight size={15} /></a></div>
            <div className="grid min-w-0 gap-6 sm:grid-cols-2 sm:gap-x-8 lg:pt-5">
              <div className="min-w-0 border-b border-white/15 pb-5"><span className="contact-label">{t("COME VISIT", "கடை முகவரி")}</span><address className="mt-3 text-xs not-italic leading-6 text-white/85">{t("36/2341, West Vandikkara Street,", "36/2341, மேற்கு வண்டிக்காரத் தெரு,")}<br />{t("Thanjavur – 613001,", "தஞ்சாவூர் – 613001,")}<br />{t("Tamil Nadu.", "தமிழ்நாடு.")}</address><a href={directionsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-[#d4dfb6] hover:text-white">{t("Get Directions", "வழியைக் காண்க")} <ArrowUpRight size={14} /></a></div>
              <div className="min-w-0 border-b border-white/15 pb-5"><span className="contact-label">{t("GIVE US A CALL", "தொலைபேசி")}</span><a href="tel:+919843031867" className="mt-3 block text-xl font-semibold tracking-wide text-white hover:text-[#d4dfb6]">9843031867</a><a href="tel:+919943462059" className="mt-2 block text-xl font-semibold tracking-wide text-white hover:text-[#d4dfb6]">9943462059</a><p className="mt-3 text-[10px] text-white/60">{t("A friendly hello is always welcome.", "பொருட்களைப் பற்றி அழைத்துக் கேளுங்கள்.")}</p></div>
              <div className="min-w-0 sm:col-span-2"><span className="contact-label">{t("WRITE TO US", "மின்னஞ்சல்")}</span><a href="mailto:karaimeendar1960@gmail.com" className="mt-3 flex flex-wrap items-center gap-2 break-all text-sm font-medium text-white hover:text-[#d4dfb6]">karaimeendar1960@gmail.com <ArrowUpRight size={15} className="shrink-0" /></a></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-cream">
        <div className="page-width flex flex-col items-center justify-between gap-6 py-9 sm:flex-row">
          <Link to={home} search={defaults} className="flex items-center gap-3"><img crossOrigin="anonymous" src={logo} alt={t("Karaimeendar Dairy", "Karaimeendar பால் பண்ணை")} width={43} height={43} loading="lazy" className="size-11 rounded-full bg-white object-contain" /><span><span className="block text-[13px] font-extrabold tracking-wide text-navy">{t("KARAIMEENDAR DAIRY", "Karaimeendar பால் பண்ணை")}</span><span className="mt-1 block text-[10px] text-muted">{t("Traditional Taste • Pure Quality", "பாரம்பரிய சுவை • தூய தரம்")}</span></span></Link>
          <nav aria-label={t("Footer navigation", "கீழ்ப்பக்க இணைப்புகள்")} className="flex flex-wrap justify-center gap-6 text-[11px] font-semibold text-muted"><Link to={home} search={search} hash="products" className="hover:text-blue">{t("Our Products", "பொருட்கள்")}</Link><Link to={home} search={search} hash="our-story" className="hover:text-blue">{t("Our Story", "எங்கள் கதை")}</Link><Link to={home} search={search} hash="visit" className="hover:text-blue">{t("Contact Us", "தொடர்பு")}</Link></nav>
          <Link to={home} search={search} hash="" className="flex size-9 items-center justify-center rounded-full border border-line bg-transparent text-navy hover:bg-sand" aria-label={t("Back to top", "பக்கத்தின் தொடக்கத்திற்கு")}><ArrowDown size={15} className="rotate-180" /></Link>
        </div>
        <div className="page-width flex flex-col items-center justify-between gap-2 border-t border-line py-5 text-center text-[9px] text-muted sm:flex-row"><p>{t("© Karaimeendar Dairy. All rights reserved.", "© Karaimeendar பால் பண்ணை. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.")}</p><p>{t("From Thanjavur, with a little love.", "தஞ்சாவூரிலிருந்து அன்புடன்.")} <Heart size={9} className="ml-1 inline text-blue" /></p><a href="https://monstarx.com" className="inline-flex min-h-11 items-center text-[11px] font-semibold text-blue underline underline-offset-4 hover:text-navy">Designed by MonstarX</a></div>
      </footer>
      {selected && <ProductStory key={selected.id} product={selected} onClose={() => setSelected(null)} onSelect={setSelected} />}
    </>
  )
}

function ProductCard({ product, index, onSelect }: { product: Product; index: number; onSelect: (product: Product) => void }) {
  const { language, t } = useStorefrontLanguage()
  const category = categoriesFor(language).find((item) => item.id === product.category)
  return (
    <button data-reveal style={{ transitionDelay: `${index % 4 * 45}ms` }} type="button" onClick={() => onSelect(product)} className="product-card group min-w-0 bg-transparent text-left text-navy" aria-label={t(`Watch ${product.name} product story`, `${product.name} படக்கதையைக் காண்க`)}>
      <div className="product-photo relative aspect-[1/1.08] overflow-hidden rounded-[16px] bg-sand">
        <img src={product.image} alt={product.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055] group-focus-visible:scale-[1.055]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/85 px-2 py-1 text-[7px] font-bold tracking-[0.1em] text-navy backdrop-blur-sm"><span className="size-1 rounded-full bg-blue" /> {t("12 SECOND STORY", "12 விநாடிப் படக்கதை")}</span>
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

import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight, MapPin } from 'lucide-react'
import { DairyQuestions } from '@/components/DairyQuestions'
import { categories, directionsUrl, enquiryUrl, logo, products } from '@/data/products'

export const Route = createFileRoute('/dairy-products')({ component: DairyCatalogue })

function DairyCatalogue() {
  return (
    <main className="bg-cream text-navy">
      <header className="border-b border-line">
        <div className="page-width flex flex-wrap items-center justify-between gap-3 py-4">
          <Link to="/" search={{ category: 'all', full: false }} className="flex items-center gap-3 font-semibold">
            <img src={logo} crossOrigin="anonymous" width={44} height={44} alt="" className="rounded-full" /> Karaimeendar Dairy
          </Link>
          <Link to="/" search={{ category: 'all', full: false }} className="flex min-h-11 items-center gap-1.5 text-xs font-bold"><ArrowLeft size={15} /> Storefront</Link>
        </div>
      </header>
      <div className="page-width pt-12 sm:pt-16">
        <p className="eyebrow"><MapPin size={14} /> WEST VANDIKKARA STREET, THANJAVUR</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight sm:text-6xl">Karaimeendar Paalpannai product catalogue</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Our Thanjavur milk shop lists cow milk, packaged buffalo milk, curd, cow milk ghee and palkova. Browse all {products.length} products in English and Tamil, then tap one to ask about today’s stock, price or pack sizes on WhatsApp.</p>
        <p lang="ta" className="mt-2 max-w-2xl text-sm leading-7">தஞ்சாவூர் பால்பண்ணையில் கிடைக்கும் பால், தயிர், நெய், பனீர் மற்றும் பிற பொருட்களின் பட்டியல். இன்றைய இருப்பை வாட்ஸ்ஆப்பில் கேட்கலாம்.</p>
        <nav aria-label="Catalogue categories" className="mt-6 flex flex-wrap gap-2">
          {categories.filter(c => c.id !== 'all').map(c => <a key={c.id} href={'#' + c.id} className="button-outline">{c.name}</a>)}
        </nav>
        {categories.filter(c => c.id !== 'all').map(category => (
          <section key={category.id} id={category.id} className="scroll-mt-6 pt-10" aria-labelledby={'title-' + category.id}>
            <h2 id={'title-' + category.id} className="font-display text-3xl">{category.id === 'essentials' ? category.shortName : category.name}</h2>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {products.filter(p => p.category === category.id).map(p => (
                <li key={p.id} className="border-t border-line">
                  <a href={enquiryUrl(p.name)} target="_blank" rel="noreferrer" className="flex items-start gap-3 py-5 hover:text-blue">
                    <img src={p.image} alt="" width={68} height={68} loading="lazy" className="size-16 shrink-0 rounded-lg bg-sand object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold">{p.name}</h3><p lang="ta" className="mt-1 text-sm">{p.nameTa}</p>
                      <p className="mt-2 text-xs leading-5 text-muted">{p.description}</p>
                    </div>
                    <span className="sr-only">Enquire on WhatsApp</span><ArrowUpRight size={15} className="mt-1 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <DairyQuestions path="/dairy-products" />
      <footer className="bg-navy text-white">
        <div className="page-width flex flex-wrap items-center justify-between gap-5 py-8 text-sm">
          <address className="not-italic">Karaimeendar Dairy<br />36/2341, West Vandikkara Street, Thanjavur 613001, Tamil Nadu</address>
          <a href="tel:+919843031867" className="inline-flex min-h-11 items-center underline">Call 9843031867</a>
          <a href={directionsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline">Get directions</a>
        </div>
      </footer>
    </main>
  )
}

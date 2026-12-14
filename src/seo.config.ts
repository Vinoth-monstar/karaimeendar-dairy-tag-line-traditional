// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "",
  "siteName": "KARAIMEENDAR DAIRY Tag Line Traditional",
  "defaultTitle": "Karaimeendar Dairy | Traditional Taste • Pure Quality | Thanjavur",
  "titleTemplate": "%s · Karaimeendar Dairy",
  "defaultDescription": "Discover Karaimeendar Dairy in Thanjavur: milk, curd, cow milk ghee, paneer, traditional sweets, flavoured milk and homemade essentials. Call 9843031867 or visit West Vandikkara Street.",
  "keywords": [],
  "locale": "en",
  "themeColor": "",
  "image": "https://files.monstarx.app/l6srheyacy/public/images/cow-milk.webp",
  "imageAlt": "Cow milk in a clear bottle and tumbler, an illustrative Karaimeendar Dairy product photograph.",
  "twitterSite": "",
  "twitterCard": "summary_large_image",
  "indexable": false,
  "robots": {
    "mode": "allow",
    "disallow": [],
    "aiCrawlers": "allow",
    "custom": ""
  },
  "sitemap": {
    "enabled": true,
    "exclude": [],
    "extra": []
  },
  "llms": {
    "enabled": true,
    "summary": "",
    "notes": ""
  },
  "organization": {
    "name": "KARAIMEENDAR DAIRY Tag Line Traditional",
    "type": "Organization",
    "logo": null,
    "sameAs": [],
    "email": "",
    "phone": "",
    "address": ""
  },
  "verification": {
    "google": "",
    "bing": "",
    "yandex": "",
    "pinterest": ""
  },
  "faq": [],
  "pages": [
    {
      "path": "/",
      "title": "Karaimeendar Dairy | Traditional Taste • Pure Quality",
      "description": "Explore all 19 products from Karaimeendar Dairy, Thanjavur. Milk, dairy favourites, rose milk, badam milk and homemade essentials. Call 9843031867.",
      "summary": "Karaimeendar Dairy offers 19 milk, dairy, beverage and homemade products at 36/2341, West Vandikkara Street, Thanjavur – 613001, Tamil Nadu. Contact 9843031867, 9943462059 or karaimeendar1960@gmail.com. Each product has an illustrative animated photo story. Enquire for current prices and availability."
    },
    {
      "path": "/llms.txt"
    },
    {
      "path": "/robots.txt"
    },
    {
      "path": "/sitemap.xml"
    }
  ],
  "paths": [
    "/",
    "/llms.txt",
    "/robots.txt",
    "/sitemap.xml"
  ]
}

export default seo

import images from '@/assets/milk-icons.json'

// MonstarX stores text sources. Serve the small raster exports of public/favicon.svg
// from the same origin so tab icons and mobile bookmarks also work without a CDN.
export function milkIcon(filename: string): Response {
  if (!Object.hasOwn(images, filename)) return new Response('Not found', { status: 404 })
  const encoded = images[filename as keyof typeof images]
  return new Response(Uint8Array.from(atob(encoded), char => char.charCodeAt(0)), {
    headers: {
      'Content-Type': filename === 'favicon.ico' ? 'image/x-icon' : 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}

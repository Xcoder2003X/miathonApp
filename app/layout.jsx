import './globals.css'

export const metadata = {
  title: 'DyslexIA — Lire sans frontières',
  description: 'Agent IA qui aide les enfants dyslexiques marocains à lire leurs manuels scolaires',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        {/* Sora — police display moderne pour l'UI */}
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap"
          rel="stylesheet"
        />
        {/* OpenDyslexic — chargée via CSS @font-face dans globals.css */}
      </head>
      <body className="font-display bg-ink min-h-screen">
        {children}
      </body>
    </html>
  )
}

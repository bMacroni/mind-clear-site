import type { Metadata } from 'next'
import { Archivo, Archivo_Black, Caveat } from 'next/font/google'
import './globals.css'

// The app's typefaces: Archivo for text, Archivo Black for titles.
const archivo = Archivo({ subsets: ['latin'], display: 'swap', variable: '--font-sans' })
const archivoBlack = Archivo_Black({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
})

// Handwriting for the notebook's whiteboard figures.
// See components/notebook/Whiteboard.tsx.
const caveat = Caveat({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-hand',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://mind-clear.com'),
  title: 'Mind Clear — Clear your head. One step at a time.',
  description:
    'Dump everything on your mind. Mind Clear turns it into a plan. AI-powered planning built for ADHD brains — gentle on bad days. Free on Android.',
  keywords: ['ADHD', 'ADHD planner', 'brain dump', 'task paralysis', 'AI planning'],
  authors: [{ name: 'Mind Clear' }],
  openGraph: {
    title: 'Mind Clear — Clear your head. One step at a time.',
    description:
      'Dump everything on your mind. Mind Clear turns it into a plan. Built for ADHD brains.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} ${archivoBlack.variable} ${caveat.variable} font-sans`}>{children}</body>
    </html>
  )
}

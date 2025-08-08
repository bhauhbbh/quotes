import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Unfortunate Quotes',
  description: 'A collection of amusing and awkward quotes by public figures',
  keywords: 'quotes, funny quotes, public figures, unfortunate quotes',
  authors: [{ name: 'Unfortunate Quotes' }],
  openGraph: {
    title: 'Unfortunate Quotes',
    description: 'A collection of amusing and awkward quotes by public figures',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
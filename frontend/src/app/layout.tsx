import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SteganoVault — Hide Messages in Plain Sight',
  description:
    'A professional steganography platform for cybersecurity education. Hide AES-encrypted messages inside ordinary images using LSB techniques. Undetectable without the key.',
  keywords: [
    'steganography', 'cybersecurity', 'LSB', 'encryption', 'AES',
    'hidden messages', 'image steganography', 'information hiding',
    'cybersecurity education', 'Fernet encryption',
  ],
  authors: [{ name: 'SteganoVault' }],
  openGraph: {
    title: 'SteganoVault — Hide Messages in Plain Sight',
    description: 'Professional LSB steganography with AES encryption. Educational cybersecurity tool.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#080b12',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* Preload critical fonts from Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Space+Mono:wght@400;700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-noise">
        {children}
      </body>
    </html>
  )
}

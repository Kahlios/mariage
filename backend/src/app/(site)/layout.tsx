import type { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
  title: 'Mariage - Backend',
  description: 'API et admin du site de mariage',
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}

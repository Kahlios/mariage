import Link from 'next/link'
import React from 'react'

export default function HomePage() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Mariage - Backend</h1>
      <p>API Payload CMS pour le site de mariage.</p>
      <ul>
        <li>
          <Link href="/admin">Panneau d'administration</Link>
        </li>
        <li>
          <a href="/api/guests">API Guests</a>
        </li>
      </ul>
    </main>
  )
}

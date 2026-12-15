import { useState } from 'react'

export default function CookieBanner() {
  const [accepted, setAccepted] = useState(() => localStorage.getItem('fikabaren-cookies') === 'ok')

  if (accepted) return null

  const accept = () => {
    localStorage.setItem('fikabaren-cookies', 'ok')
    setAccepted(true)
  }

  return (
    <section className="cookie-banner" aria-label="Information om kakor">
      <p>Vi använder kakor 🍪 (både de digitala och de goda) för att förbättra din upplevelse.</p>
      <button className="btn btn-small" onClick={accept}>Okej!</button>
    </section>
  )
}

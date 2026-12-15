import { useState } from 'react'

export default function PromoBanner() {
  // Visa erbjudandet direkt så att innehållet inte flyttas efter laddningen.
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return (
    <aside className="promo" aria-label="Veckans erbjudande">
      <span>☕ Veckans erbjudande: Kaffe + kanelbulle för 59 kr! Gäller t.o.m. söndag.</span>
      <button className="promo-close" aria-label="Stäng erbjudandet" onClick={() => setVisible(false)}>✕</button>
    </aside>
  )
}

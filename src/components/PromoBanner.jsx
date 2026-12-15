import { useState } from 'react'

export default function PromoBanner() {
  // Visa erbjudandet direkt så att innehållet inte flyttas efter laddningen.
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return (
    <div className="promo animate__animated animate__fadeInDown">
      <span>☕ Veckans erbjudande: Kaffe + kanelbulle för 59 kr! Gäller t.o.m. söndag.</span>
      <span className="promo-close" onClick={() => setVisible(false)}>✕</span>
    </div>
  )
}

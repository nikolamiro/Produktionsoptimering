import { useState } from 'react'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  return (
    <div className="newsletter">
      <h2>Få veckans bakverk i inkorgen</h2>
      {done ? (
        <p role="status">Tack! Vi hör av oss snart.</p>
      ) : (
        <form className="newsletter-form" onSubmit={event => { event.preventDefault(); setDone(true) }}>
          <label className="sr-only" htmlFor="newsletter-email">E-postadress för nyhetsbrev</label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            required
            placeholder="Din e-postadress"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Prenumerera</button>
        </form>
      )}
    </div>
  )
}

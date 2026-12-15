import { useState } from 'react'

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [showMap, setShowMap] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', subject: 'bestallning', message: '' })

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  return (
    <div className="page">
      <h1 className="page-title">Kontakta oss</h1>
      <div className="contact">
        <div>
          <p>Vill du beställa tårta, boka lokalen eller bara säga hej? Fyll i formuläret så svarar vi inom ett dygn.</p>
          {sent ? (
            <div className="success" role="status">Tack för ditt meddelande, {form.name}! Vi återkommer snart.</div>
          ) : (
            <form className="form" onSubmit={event => { event.preventDefault(); setSent(true) }}>
              <label htmlFor="contact-name">Namn</label>
              <input id="contact-name" name="name" autoComplete="name" required value={form.name} onChange={update('name')} />
              <label htmlFor="contact-email">E-post</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={update('email')} />
              <label htmlFor="contact-subject">Ämne</label>
              <select id="contact-subject" value={form.subject} onChange={update('subject')}>
                <option value="bestallning">Tårtbeställning</option>
                <option value="bokning">Boka lokalen</option>
                <option value="ovrigt">Övrigt</option>
              </select>
              <label htmlFor="contact-message">Meddelande</label>
              <textarea id="contact-message" required rows={6} value={form.message} onChange={update('message')} />
              <button type="submit" className="btn btn-primary">Skicka</button>
            </form>
          )}
        </div>
        <div>
          <p><b>Adress:</b> Kanelgatan 12, 123 45 Bullerby</p>
          <p><b>Telefon:</b> 012-345 67 89</p>
          <p><b>E-post:</b> hej@fikabaren.se</p>
          {showMap ? <iframe
            title="Karta över Fikabarens område"
            loading="lazy"
            className="map"
            src="https://www.google.com/maps?q=Stortorget%20Stockholm&output=embed"
          /> : <button className="btn btn-small" onClick={() => setShowMap(true)}>Visa karta</button>}
        </div>
      </div>
    </div>
  )
}

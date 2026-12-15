import { Link } from 'react-router-dom'
import Image from './Image'

export default function Hero() {

  return (
    <div className="hero">
      <Image src="/images/hero.jpg" alt="" className="hero-image" loading="eager" fetchPriority="high" sizes="100vw" />
      <div className="hero-overlay">
        <h1 className="hero-title">Välkommen till Fikabaren</h1>
        <p className="hero-text">Nybakat, nybryggt och alltid lika mysigt. Slå dig ner för en riktig svensk fika.</p>
        <Link className="btn btn-primary" to="/meny">Se menyn</Link>
      </div>
    </div>
  )
}

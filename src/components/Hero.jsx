import { useNavigate } from 'react-router-dom'
import Image from './Image'

export default function Hero() {
  const navigate = useNavigate()

  return (
    <div className="hero">
      <Image src="/images/hero.jpg" alt="" className="hero-image" loading="eager" fetchPriority="high" sizes="100vw" />
      <div className="hero-overlay">
        <div className="hero-title animate__animated animate__fadeInUp">Välkommen till Fikabaren</div>
        <p className="hero-text">Nybakat, nybryggt och alltid lika mysigt. Slå dig ner för en riktig svensk fika.</p>
        <div className="btn btn-primary" onClick={() => navigate('/meny')}>Se menyn</div>
      </div>
    </div>
  )
}

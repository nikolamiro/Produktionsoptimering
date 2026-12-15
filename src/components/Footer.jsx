import { Link } from 'react-router-dom'
import { today, isOpenNow } from '../utils/format'
import Icon from './Icon'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h2 className="footer-title">Fikabaren</h2>
          <p className="muted">Hantverksbageri och kafé sedan 1998. Vi bakar allt från grunden, varje dag.</p>
        </div>
        <div>
          <h2 className="footer-title">Öppettider</h2>
          <p className="muted">Mån–fre 07–19<br />Lör–sön 09–17</p>
          <p className="muted small">
            {today()}: {isOpenNow() ? <span className="open">Öppet nu</span> : <span className="closed">Stängt</span>}
          </p>
        </div>
        <div>
          <h2 className="footer-title">Hitta hit</h2>
          <p className="muted">Kanelgatan 12<br />123 45 Bullerby</p>
          <Link to="/kontakt" className="muted">Läs mer</Link>
        </div>
        <div>
          <h2 className="footer-title">Följ oss</h2>
          <div className="social">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="Camera" /></a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon name="Users" /></a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X"><Icon name="AtSign" /></a>
          </div>
        </div>
      </div>
      <p className="copyright">© {new Date().getFullYear()} Fikabaren AB</p>
    </footer>
  )
}

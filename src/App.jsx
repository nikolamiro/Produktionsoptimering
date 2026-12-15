import { Routes, Route, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import PromoBanner from './components/PromoBanner'
import CookieBanner from './components/CookieBanner'
import Home from './pages/Home'
const Menu = lazy(() => import('./pages/Menu'))
const Product = lazy(() => import('./pages/Product'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Cart = lazy(() => import('./pages/Cart'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    if (window.FikaTracker) window.FikaTracker.track('navigate', { path: location.pathname })
  }, [location.pathname])

  return (
    <div className="app">
      <PromoBanner />
      <Header />
      <div className="content">
        <Suspense fallback={<p role="status">Laddar sidan…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/meny" element={<Menu />} />
          <Route path="/meny/:id" element={<Product />} />
          <Route path="/om-oss" element={<About />} />
          <Route path="/kontakt" element={<Contact />} />
          <Route path="/varukorg" element={<Cart />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </div>
      <Footer />
      <CookieBanner />
    </div>
  )
}

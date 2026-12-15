import Image from '../components/Image'
import { Link, useParams } from 'react-router-dom'
import products, { categories } from '../data/products'
import reviewData from '../data/generated-reviews.json'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import ReviewList from '../components/ReviewList'
import ProductCard from '../components/ProductCard'
import Icon from '../components/Icon'

export default function Product() {
  const { id } = useParams()
  const { add } = useCart()
  const product = products.find(product => product.id === id)

  if (!product) {
    return (
      <div className="page">
        <h1 className="page-title">Produkten hittades inte</h1>
        <Link to="/meny">Tillbaka till menyn</Link>
      </div>
    )
  }

  const productReviews = reviewData[id].reviews
  const avg = reviewData[id].average
  const related = products.filter(p => p.category === product.category && p.id !== id).slice(0, 3)

  return (
    <div className="page">
      <Link to="/meny" className="back"><Icon name="ArrowLeft" size={16} /> Tillbaka</Link>
      <div className="product">
        <Image src={product.image} alt={product.name} className="product-img" />
        <div className="product-info">
          <h1 className="page-title">{product.name}</h1>
          <div className="muted">{categories[product.category]} · ★ {avg} ({reviewData[id].count} omdömen)</div>
          <p className="product-desc">{product.description}</p>
          <div className="price big">{formatPrice(product.price)}</div>
          {product.allergens.length > 0 && (
            <p className="allergens">Innehåller: {product.allergens.join(', ')}</p>
          )}
          <button className="btn btn-primary" onClick={() => add(product.id)}>
            <Icon name="ShoppingBag" size={18} /> Lägg i varukorgen
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="section">
          <h2>Du kanske också gillar</h2>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      <div className="section">
        <h2>Omdömen</h2>
        <ReviewList reviews={productReviews.slice(0, 5)} />
      </div>
    </div>
  )
}

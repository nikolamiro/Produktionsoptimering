import Image from './Image'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import Icon from './Icon'

export default function ProductCard({ product }) {
  const { add } = useCart()

  return (
    <div className="card">
      <Link to={`/meny/${product.id}`}>
        <Image src={product.image} alt={product.name} className="card-img" />
      </Link>
      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        <p className="card-desc">{product.description}</p>
        <div className="card-footer">
          <span className="price">{formatPrice(product.price)}</span>
          <button className="btn btn-icon" aria-label={`Lägg ${product.name} i varukorgen`} onClick={() => add(product.id)}>
            <Icon name="Plus" size={18} />
          </button>
        </div>
        <Link to={`/meny/${product.id}`} className="read-more">Läs mer om {product.name}</Link>
      </div>
    </div>
  )
}

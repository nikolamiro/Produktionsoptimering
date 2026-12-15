import { useState } from 'react'
import ProductCard from '../components/ProductCard'
import products, { categories } from '../data/products'

export default function Menu() {
  const [input, setInput] = useState('')
  const [category, setCategory] = useState('alla')
  const [sort, setSort] = useState('popular')

  const query = input.trim().toLowerCase()

  let filtered = products.filter(
    (p) =>
      (category === 'alla' || p.category === category) &&
      (p.name.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase()))
  )
  if (sort === 'price-asc') filtered = filtered.slice().sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') filtered = filtered.slice().sort((a, b) => b.price - a.price)
  if (sort === 'popular') filtered = filtered.slice().sort((a, b) => Number(b.popular) - Number(a.popular))

  const grouped = {}
  for (const product of filtered) {
    if (!grouped[product.category]) grouped[product.category] = []
    grouped[product.category].push(product)
  }

  return (
    <div className="page">
      <h1 className="page-title">Vår meny</h1>
      <p className="muted">Allt bakas på plats varje morgon. Fråga personalen om allergener.</p>

      <div className="filters">
        <label className="sr-only" htmlFor="menu-search">Sök i menyn</label>
        <input
          id="menu-search"
          type="search"
          className="search"
          placeholder="Sök bland bakverk och drycker..."
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
          }}
        />
        <label className="sr-only" htmlFor="menu-sort">Sortera produkter</label>
        <select id="menu-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="popular">Populärast</option>
          <option value="price-asc">Pris: lägst först</option>
          <option value="price-desc">Pris: högst först</option>
        </select>
      </div>

      <div className="chips">
        {['alla', ...Object.keys(categories)].map((c) => (
          <button key={c} aria-pressed={category === c} className={`chip ${category === c ? 'chip-active' : ''}`} onClick={() => setCategory(c)}>
            {c === 'alla' ? 'Alla' : categories[c]}
          </button>
        ))}
      </div>

      {filtered.length === 0 && <p>Inga produkter matchade din sökning.</p>}

      {Object.keys(grouped).map((cat) => (
        <div key={cat} className="menu-group">
          <h2>{categories[cat]}</h2>
          <div className="grid">
            {grouped[cat].map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

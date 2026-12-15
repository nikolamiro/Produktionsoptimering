import { readFile, writeFile } from 'node:fs/promises'
import products from '../src/data/products.js'
import { scoreProducts, latestReviews } from '../src/utils/recommendations.js'

const reviews = JSON.parse(await readFile('src/data/reviews.json', 'utf8'))
const home = {
  favorites: scoreProducts(products, reviews).slice(0, 6),
  shownReviews: latestReviews(reviews, 3),
  reviewCount: reviews.length,
}
const productReviews = {}
for (const product of products) {
  const rows = reviews.filter(review => review.productId === product.id)
  const average = rows.reduce((sum, review) => sum + review.rating, 0) / (rows.length || 1)
  productReviews[product.id] = {
    count: rows.length,
    average: Math.round(average * 10) / 10,
    reviews: latestReviews(rows, 5),
  }
}
await writeFile('src/data/generated-home.json', JSON.stringify(home))
await writeFile('src/data/generated-reviews.json', JSON.stringify(productReviews))
console.log(`Prepared summaries of ${reviews.length} reviews without shipping the whole source dataset`)

import images from '../data/generated-images'

export default function Image({ src, alt, sizes = '(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 400px', loading = 'lazy', ...props }) {
  const image = images[src]
  if (!image) throw new Error(`Missing optimized image: ${src}`)
  return <img src={image.src} srcSet={image.srcSet} sizes={sizes} width={image.width} height={image.height}
    alt={alt} loading={loading} decoding="async" {...props} />
}

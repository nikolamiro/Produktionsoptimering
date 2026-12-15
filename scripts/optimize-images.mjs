import sharp from 'sharp'
import { readdir, mkdir, writeFile } from 'node:fs/promises'
import { join, basename } from 'node:path'

const output = 'src/assets/optimized'
await mkdir(output, { recursive: true })
const imports = []
const entries = []
const sizes = []
let index = 0

async function convert(directory) {
  for (const file of await readdir(directory, { withFileTypes: true })) {
    const source = join(directory, file.name)
    if (file.isDirectory()) {
      await convert(source)
      continue
    }
    const metadata = await sharp(source).metadata()
    const name = basename(file.name).replace(/\.[^.]+$/, '')
    let widths = [320, 640, 960]
    if (name === 'hero' || name === 'interior') widths = [640, 1280, 1920]
    if (name === 'logo') widths = [320]
    if (name.startsWith('team-')) widths = [320, 640]
    const variants = []
    for (const width of widths) {
      const filename = `${name}-${width}.webp`
      const result = await sharp(source).rotate().resize({ width, withoutEnlargement: true })
        .webp({ quality: 76, effort: 5 }).toFile(join(output, filename))
      const variable = `image${index++}`
      imports.push(`import ${variable} from '../assets/optimized/${filename}'`)
      variants.push({ variable, width: result.width })
      sizes.push(result.size)
    }
    const key = '/' + source.replaceAll('\\', '/').replace(/^public\//, '')
    const srcSet = variants.map(item => `\${${item.variable}} ${item.width}w`).join(', ')
    entries.push(`  '${key}': { src: ${variants.at(-1).variable}, srcSet: \`${srcSet}\`, width: ${metadata.width}, height: ${metadata.height} }`)
  }
}

await convert('public/images')
await sharp('public/favicon.png').resize(48, 48).png().toFile(join(output, 'favicon.png'))
await writeFile('src/data/generated-images.js', imports.join('\n') + '\n\nexport default {\n' + entries.join(',\n') + '\n}\n')
console.log(`Created ${sizes.length} responsive WebP files, ${Math.round(sizes.reduce((a, b) => a + b, 0) / 1024)} KiB total`)

const site = process.env.SITE_URL
const expected = process.env.EXPECTED_COMMIT
if (!site || !expected) throw new Error('SITE_URL and EXPECTED_COMMIT are required')
let deployed = false
for (let attempt = 1; attempt <= 90; attempt++) {
  try {
    const url = new URL('/version.json', site)
    url.searchParams.set('check', Date.now())
    const response = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { 'cache-control': 'no-cache' } })
    const version = await response.json()
    if (response.ok && version.commit === expected) { deployed = true; break }
  } catch { /* En tidigare version eller en pågående deploy kan sakna version.json. */ }
  console.log(`Waiting for Render revision ${expected}, attempt ${attempt}/90`)
  await new Promise(resolve => setTimeout(resolve, 10000))
}
if (!deployed) throw new Error('Render did not publish the expected commit within 15 minutes')
console.log(`Verified deployed revision: ${expected}`)

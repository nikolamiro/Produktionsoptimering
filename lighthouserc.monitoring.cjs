const config = require('./lighthouserc.cjs')

if (!process.env.MONITOR_URL) {
  throw new Error('MONITOR_URL must contain the deployed site URL')
}

const base = new URL(process.env.MONITOR_URL)
if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password) {
  throw new Error('MONITOR_URL must be an HTTP(S) URL without credentials')
}

module.exports = {
  ci: {
    collect: {
      url: config.ci.collect.url.map(url => new URL(new URL(url).pathname, base).href),
      numberOfRuns: config.ci.collect.numberOfRuns,
    },
    assert: config.ci.assert,
  },
}

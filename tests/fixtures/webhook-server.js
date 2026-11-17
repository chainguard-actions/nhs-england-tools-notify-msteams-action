// Minimal local webhook receiver standing in for an MS Teams incoming webhook.
// Usage: node webhook-server.js <port> <output-file> [status-code]
const http = require('http')
const fs = require('fs')

const port = parseInt(process.argv[2] || '8765', 10)
const outFile = process.argv[3] || '/tmp/webhook-body.json'
const status = parseInt(process.argv[4] || '200', 10)

const server = http.createServer((req, res) => {
  let body = ''
  req.on('data', chunk => {
    body += chunk
  })
  req.on('end', () => {
    fs.writeFileSync(outFile, body)
    fs.writeFileSync(
      outFile + '.meta',
      JSON.stringify({
        method: req.method,
        url: req.url,
        contentType: req.headers['content-type'] || ''
      })
    )
    res.writeHead(status, {'Content-Type': 'text/plain'})
    res.end(status === 200 ? '1' : 'error')
  })
})

server.listen(port, '127.0.0.1', () => {
  fs.writeFileSync(outFile + '.ready', 'ready')
})

import http from 'node:http';
import worker from '../dist/server/index.js';
const portIndex = process.argv.indexOf('--port');
const port = process.env.PORT || (portIndex >= 0 && process.argv[portIndex + 1]) || 5173;
http.createServer(async (req, res) => {
  try {
    const out = await worker.fetch(new Request(new URL(req.url, 'http://localhost'), { method: req.method, headers: req.headers }));
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, '0.0.0.0');

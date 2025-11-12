// StarJack.io clone server: serves archived static assets and websocket relay
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 8080;
const PATH = process.env.WS_PATH || '/ws';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const staticRoot = path.join(__dirname, 'public');

app.use(
  express.static(staticRoot, {
    setHeaders(res, servedPath) {
      if (servedPath.endsWith('.unityweb')) {
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Encoding', 'gzip');
      }
    }
  })
);

app.get('*', (req, res) => {
  res.sendFile(path.join(staticRoot, 'index.html'));
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: PATH });

wss.on('connection', (ws) => {
  ws.on('message', (msg) => {
    for (const client of wss.clients) {
      if (client !== ws && client.readyState === client.OPEN) {
        client.send(msg);
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`StarJack clone listening on http://localhost:${PORT}`);
  console.log(`WebSocket relay available at ws://localhost:${PORT}${PATH}`);
});

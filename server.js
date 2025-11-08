// Minimal WebSocket relay for cross-device play
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 8080;
const PATH = process.env.WS_PATH || '/ws';
const server = http.createServer((req, res) => { res.writeHead(200); res.end('ok'); });
const wss = new WebSocketServer({ server, path: PATH });
wss.on('connection', (ws) => { ws.on('message', (msg) => {
  for (const c of wss.clients) if (c !== ws && c.readyState === c.OPEN) c.send(msg);
});});
server.listen(PORT, () => console.log('Relay on :' + PORT + PATH));

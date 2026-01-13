const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const wss = new WebSocket.Server({ port: PORT });

let players = {};

wss.on("connection", ws => {
  const id = Date.now().toString();
  players[id] = { x: 100, y: 300, dir: 1 };

  ws.send(JSON.stringify({ type: "init", id }));

  ws.on("message", msg => {
    const data = JSON.parse(msg);
    if (data.type === "move") {
      players[id] = data.player;
    }
  });

  ws.on("close", () => {
    delete players[id];
  });
});

setInterval(() => {
  const packet = JSON.stringify({ type: "update", players });
  wss.clients.forEach(c => {
    if (c.readyState === WebSocket.OPEN) {
      c.send(packet);
    }
  });
}, 50);

console.log("Servidor multiplayer online");

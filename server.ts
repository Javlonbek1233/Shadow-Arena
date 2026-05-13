import express from "express";
import path from "path";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // Game State
  const players: Record<string, any> = {};
  const waitingQueue: string[] = [];

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("join_matchmaking", (playerData) => {
      players[socket.id] = {
        id: socket.id,
        x: Math.random() * 800,
        y: Math.random() * 600,
        character: playerData.character || 'blue',
        health: 100,
        name: playerData.name || `Player_${socket.id.substring(0, 4)}`,
        score: 0
      };

      waitingQueue.push(socket.id);
      
      if (waitingQueue.length >= 2) {
        const p1Id = waitingQueue.shift()!;
        const p2Id = waitingQueue.shift()!;
        const roomId = `room_${p1Id}_${p2Id}`;

        io.sockets.sockets.get(p1Id)?.join(roomId);
        io.sockets.sockets.get(p2Id)?.join(roomId);

        io.to(roomId).emit("match_found", {
          roomId,
          players: {
            [p1Id]: players[p1Id],
            [p2Id]: players[p2Id]
          }
        });
      }
    });

    socket.on("player_move", (data) => {
      if (players[socket.id]) {
        players[socket.id].x = data.x;
        players[socket.id].y = data.y;
        socket.to(data.roomId).emit("player_moved", {
          id: socket.id,
          x: data.x,
          y: data.y,
          anim: data.anim
        });
      }
    });

    socket.on("player_attack", (data) => {
      socket.to(data.roomId).emit("player_attacked", {
        attackerId: socket.id,
        targetId: data.targetId,
        damage: data.damage
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
      delete players[socket.id];
      const index = waitingQueue.indexOf(socket.id);
      if (index > -1) waitingQueue.splice(index, 1);
    });
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

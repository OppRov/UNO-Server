import express from "express";
import http from "http";
import { Server } from "socket.io";
import Game from "./models/UnoGame.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for dev — restrict in production
  },
});

const games = {}; // { gameId: Game instance }

io.on("connection", (socket) => {
  console.log("🔌 A user connected:", socket.id);

  socket.on("createGame", ({ playerName }, callback) => {
    const game = new Game();
    const player = game.addPlayer(playerName);
    games[game.id] = game;

    socket.join(game.id);
    socket.data.gameId = game.id;
    socket.data.playerId = player.id;

    callback({ gameId: game.id, playerId: player.id });
    io.to(game.id).emit("lobbyUpdate", game.players);
  });

  socket.on("joinGame", ({ gameId, playerName }, callback) => {
    const game = games[gameId];
    if (!game || game.started) return callback({ error: "Game not found or already started" });

    const player = game.addPlayer(playerName);
    socket.join(game.id);
    socket.data.gameId = game.id;
    socket.data.playerId = player.id;

    callback({ gameId: game.id, playerId: player.id });
    io.to(game.id).emit("lobbyUpdate", game.players);
  });

  socket.on("startGame", () => {
    const game = games[socket.data.gameId];
    if (!game || game.started) return;

    game.startGame();
    io.to(game.id).emit("gameStarted", {
      topCard: game.deck.getTopCard(),
      players: game.players.map((p) => ({ id: p.id, name: p.name, handSize: p.hand.length })),
    });

    game.players.forEach((player) => {
      io.to(socket.id).emit("yourHand", player.hand);
    });

    io.to(game.id).emit("turn", game.getCurrentPlayer().id);
  });

  socket.on("playCard", ({ cardIndex }) => {
    const game = games[socket.data.gameId];
    if (!game) return;

    try {
      game.playTurn(socket.data.playerId, cardIndex);
      io.to(game.id).emit("cardPlayed", {
        playerId: socket.data.playerId,
        card: game.deck.getTopCard(),
      });

      // Update all players with next turn
      io.to(game.id).emit("turn", game.getCurrentPlayer().id);
    } catch (err) {
      socket.emit("error", err.message);
    }
  });

  socket.on("drawCard", () => {
    const game = games[socket.data.gameId];
    const player = game.players.find((p) => p.id === socket.data.playerId);
    const card = player.drawCard(game.deck);

    socket.emit("cardDrawn", card);
    io.to(game.id).emit("playerDrew", {
      playerId: player.id,
      newHandSize: player.hand.length,
    });

    // Optional: force end of turn here
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
    const game = games[socket.data.gameId];
    if (!game) return;

    const index = game.players.findIndex((p) => p.id === socket.data.playerId);
    if (index !== -1) {
      game.players.splice(index, 1);
      io.to(game.id).emit("lobbyUpdate", game.players);
    }
  });
});

server.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});

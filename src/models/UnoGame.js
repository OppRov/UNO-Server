import { v4 as uuidv4 } from "uuid";
import Player from "./Player.js";
import Deck from "./Deck.js";

class Game {
  constructor() {
    this.id = uuidv4();
    this.players = [];
    this.deck = new Deck();
    this.currentPlayerIndex = 0;
    this.direction = 1;
    this.started = false;
  }

  addPlayer(name) {
    const player = new Player(name);
    this.players.push(player);
    return player;
  }

  startGame() {
    if (this.players.length < 2) throw new Error("Need at least 2 players");
    this.started = true;
    this.players.forEach((p) => {
      for (let i = 0; i < 7; i++) p.drawCard(this.deck);
    });

    let topCard;
    do {
      topCard = this.deck.drawCard();
    } while (topCard.color === "wild");
    this.deck.discard(topCard);
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  playTurn(playerId, cardIndex) {
    const player = this.getCurrentPlayer();
    if (player.id !== playerId) throw new Error("Not your turn");

    const card = player.hand[cardIndex];
    const topCard = this.deck.getTopCard();
    if (!card.isPlayableOn(topCard)) throw new Error("Invalid card");

    const played = player.playCard(cardIndex);
    this.deck.discard(played);
    this.handleCardEffect(played);
    this.nextPlayer();
  }

  handleCardEffect(card) {
    if (card.value === "reverse") this.direction *= -1;
    if (card.value === "skip") this.currentPlayerIndex = this.mod(this.currentPlayerIndex + this.direction);
    if (card.value === "+2") {
      const next = this.getNextPlayer();
      for (let i = 0; i < 2; i++) next.drawCard(this.deck);
    }
    if (card.value === "+4") {
      const next = this.getNextPlayer();
      for (let i = 0; i < 4; i++) next.drawCard(this.deck);
    }
  }

  nextPlayer() {
    this.currentPlayerIndex = this.mod(this.currentPlayerIndex + this.direction);
  }

  getNextPlayer() {
    const index = this.mod(this.currentPlayerIndex + this.direction);
    return this.players[index];
  }

  mod(n) {
    return (n + this.players.length) % this.players.length;
  }
}

export default Game;

import Card from "./Card.js";

const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

class Deck {
  constructor() {
    this.drawPile = this.createDeck();
    this.discardPile = [];

    this.shuffleDrawPile();
  }

  createDeck() {
    const colors = ["red", "green", "blue", "yellow"];
    const values = [...Array(10).keys(), "skip", "reverse", "+2"];

    const deck = [];

    for (const color of colors) {
      for (const value of values) {
        deck.push(new Card(color, value));
        if (value !== 0) deck.push(new Card(color, value)); // two of each except 0
      }
    }

    // Wild cards
    for (let i = 0; i < 4; i++) {
      deck.push(new Card("wild", "wild"));
      deck.push(new Card("wild", "+4"));
    }

    return deck;
  }

  shuffleDrawPile() {
    this.drawPile = shuffle(this.drawPile);
  }

  drawCard() {
    if (this.drawPile.length === 0) this.reshuffleFromDiscard();
    return this.drawPile.pop();
  }

  reshuffleFromDiscard() {
    const topCard = this.discardPile.pop();
    this.drawPile = shuffle(this.discardPile);
    this.discardPile = [topCard];
  }

  discard(card) {
    this.discardPile.push(card);
  }

  getTopCard() {
    return this.discardPile[this.discardPile.length - 1];
  }
}

export default Deck;

import { v4 as uuidv4 } from "uuid";

class Player {
  constructor(name) {
    this.id = uuidv4();
    this.name = name;
    this.hand = [];
    this.calledUno = false;
  }

  drawCard(deck) {
    const card = deck.drawCard();
    this.hand.push(card);
    return card;
  }

  playCard(index) {
    return this.hand.splice(index, 1)[0];
  }

  hasPlayableCard(topCard) {
    return this.hand.some((card) => card.isPlayableOn(topCard));
  }
}

export default Player;

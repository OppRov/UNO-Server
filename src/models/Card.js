class Card {
  constructor(suit, value) {
    this.suit = suit;
    this.value = value;
  }
  isPlayableOn(topCard) {
    return this.color === topCard.color || this.value === topCard.value || this.color === "wild";
  }
}
export default Card;

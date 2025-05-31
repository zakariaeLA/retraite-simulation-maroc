
export class RandomGenerator {
  private ix: number;
  private iy: number;
  private iz: number;

  constructor(seedX: number, seedY: number, seedZ: number) {
    this.ix = seedX;
    this.iy = seedY;
    this.iz = seedZ;
  }

  // Implementation of the alea function as specified in the requirements
  random(): number {
    this.ix = (171 * this.ix) % 30269;
    this.iy = (172 * this.iy) % 30307;
    this.iz = (170 * this.iz) % 30323;
    
    const random = (this.ix / 30269.0) + (this.iy / 30307.0) + (this.iz / 30323.0);
    return random - Math.floor(random);
  }

  // Generate random integer between min and max (inclusive)
  randomInt(min: number, max: number): number {
    return Math.floor(this.random() * (max - min + 1)) + min;
  }

  // Generate random float between min and max
  randomFloat(min: number, max: number): number {
    return this.random() * (max - min) + min;
  }
}

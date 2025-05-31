
export class RandomGenerator {
  private ix: number;
  private iy: number;
  private iz: number;

  constructor(seedX: number, seedY: number, seedZ: number) {
    this.ix = seedX;
    this.iy = seedY;
    this.iz = seedZ;
  }

  // Implementation exacte de la fonction alea du code Python
  random(): number {
    this.ix = 171 * (this.ix % 177) - 2 * Math.floor(this.ix / 177);
    this.iy = 172 * (this.iy % 176) - 35 * Math.floor(this.iy / 176);
    this.iz = 170 * (this.iz % 178) - 63 * Math.floor(this.iz / 178);

    if (this.ix < 0) {
      this.ix += 30269;
    }
    if (this.iy < 0) {
      this.iy += 30307;
    }
    if (this.iz < 0) {
      this.iz += 30323;
    }

    const inter = (this.ix / 30269.0) + (this.iy / 30307.0) + (this.iz / 30323.0);
    const result = inter - Math.floor(inter);
    
    return Math.round(result * 10000) / 10000; // Round to 4 decimal places like Python
  }

  // Fonction pour choisir un intervalle selon les fréquences
  choisirIntervalle(intervalles: [number, number][], frequences: number[]): [number, number] {
    const aleaVal = this.random();
    let cumul = 0;
    
    for (let i = 0; i < intervalles.length; i++) {
      cumul += frequences[i] / 100;
      if (aleaVal < cumul) {
        return intervalles[i];
      }
    }
    return intervalles[intervalles.length - 1];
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

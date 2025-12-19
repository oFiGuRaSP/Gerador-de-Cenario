export enum Season {
  Summer = 'Verão',
  Autumn = 'Outono',
  Winter = 'Inverno',
  Spring = 'Primavera'
}

export enum Lighting {
  GoldenHour = 'Golden Hour',
  Studio = 'Estúdio',
  Natural = 'Luz Natural',
  Dramatic = 'Dramática/Moody',
  Cloudy = 'Nublado',
  Twilight = 'Crepúsculo',
  Neon = 'Neon',
  Underwater = 'Subaquático'
}

export enum AspectRatio {
  Vertical = '9:16',
  Horizontal = '16:9'
}

export enum AgeGroup {
  Adult = 'Adulto',
  Child = 'Criança',
  Teen = 'Pré-adolescente'
}

export enum Scenery {
  Random = 'Aleatório',
  Garden = 'Jardim',
  Forest = 'Floresta',
  Beach = 'Praia',
  Snow = 'Neve',
  FlowerField = 'Campo Florido',
  GrassField = 'Campo Gramado',
  UrbanChic = 'Urbano Chic',
  Desert = 'Deserto',
  LuxuryInterior = 'Interior de Luxo',
  ClassicMansion = 'Mansão Clássica'
}

export interface GenerationParams {
  bagImage: string;
  season: Season;
  lighting: Lighting;
  aspectRatio: AspectRatio;
  holdBag: boolean;
  addSparkles: boolean;
  ageGroup: AgeGroup;
  scenery: Scenery;
}
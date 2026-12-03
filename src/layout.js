// Pure hall data for the browser scene.

export const EYE_HEIGHT = 1.6;
export const PLAYER_RADIUS = 0.35;
export const VIEW_DISTANCE = 2.6;

export const ROOM = {
  minX: -14,
  maxX: 14,
  minZ: -7,
  maxZ: 7,
  height: 4.6,
  wallThickness: 0.3
};

export const OBSTACLES = [
  {
    id: 'partition-west',
    minX: -5.15,
    maxX: -4.85,
    minZ: -3,
    maxZ: 3,
    height: 3.2
  },
  {
    id: 'partition-east',
    minX: 4.85,
    maxX: 5.15,
    minZ: -3,
    maxZ: 3,
    height: 3.2
  },
  {
    id: 'bench',
    minX: -1.2,
    maxX: 1.2,
    minZ: -0.35,
    maxZ: 0.35,
    height: 0.45
  },
  {
    id: 'rail-north',
    minX: -1.4,
    maxX: 1.4,
    minZ: -5.7,
    maxZ: -5.6,
    height: 0.9
  },
  {
    id: 'pedestal',
    minX: -13.6,
    maxX: -12.9,
    minZ: -6.6,
    maxZ: -5.9,
    height: 1.1
  }
];

export const START = { x: 0, z: 4.2, yaw: 0, pitch: 0 };

export const FEATURE_ID = 'ik-heb-een-naam';

export const DOORWAY = {
  wall: 'east',
  z: 4.0,
  width: 1.6,
  height: 2.8,
  depth: 3.0
};

export const ARTWORKS = [
  {
    id: 'iedereen-telt',
    title: 'Iedereen telt',
    article: 2,
    articleName: 'Niet discrimineren',
    text: 'Alle kinderen hebben dezelfde rechten, wie ze ook zijn en waar ze ook vandaan komen.',
    style: 'faces',
    image: null,
    x: -9.5,
    y: 1.7,
    z: -6.82,
    nx: 0,
    nz: 1,
    w: 1.8,
    h: 1.2
  },
  {
    id: 'ik-heb-een-naam',
    title: 'Ik heb een naam',
    article: 7,
    articleName: 'Naam en nationaliteit',
    text: 'Elk kind heeft vanaf de geboorte recht op een naam en een nationaliteit.',
    style: 'name',
    image: null,
    x: 0,
    y: 1.7,
    z: -6.82,
    nx: 0,
    nz: 1,
    w: 2.0,
    h: 1.3
  },
  {
    id: 'luister-naar-mij',
    title: 'Luister naar mij',
    article: 12,
    articleName: 'Je mening geven',
    text: 'Kinderen mogen hun mening geven over zaken die hen aangaan, en volwassenen luisteren daar serieus naar.',
    style: 'voice',
    image: null,
    x: 9.5,
    y: 1.7,
    z: -6.82,
    nx: 0,
    nz: 1,
    w: 1.8,
    h: 1.2
  },
  {
    id: 'naar-school',
    title: 'Naar school',
    article: 28,
    articleName: 'Onderwijs',
    text: 'Elk kind heeft recht op onderwijs; de basisschool is gratis.',
    style: 'school',
    image: null,
    x: -5.18,
    y: 1.7,
    z: 0,
    nx: -1,
    nz: 0,
    w: 1.6,
    h: 1.2
  },
  {
    id: 'spelen-mag',
    title: 'Spelen mag',
    article: 31,
    articleName: 'Spel en vrije tijd',
    text: 'Elk kind heeft recht op rust, vrije tijd en spelen, en mag meedoen aan cultuur en kunst.',
    style: 'kite',
    image: null,
    x: -4.82,
    y: 1.7,
    z: 0,
    nx: 1,
    nz: 0,
    w: 1.6,
    h: 1.2
  },
  {
    id: 'een-veilig-thuis',
    title: 'Een veilig thuis',
    article: 27,
    articleName: 'Goede levensomstandigheden',
    text: 'Elk kind heeft recht op een leven waarin het goed kan opgroeien, met een veilig huis.',
    style: 'home',
    image: null,
    x: 4.82,
    y: 1.7,
    z: 0,
    nx: -1,
    nz: 0,
    w: 1.6,
    h: 1.2
  },
  {
    id: 'gezond-groeien',
    title: 'Gezond groeien',
    article: 24,
    articleName: 'Gezondheid en zorg',
    text: 'Elk kind heeft recht op de best mogelijke gezondheid en op medische zorg.',
    style: 'tree',
    image: null,
    x: 5.18,
    y: 1.7,
    z: 0,
    nx: 1,
    nz: 0,
    w: 1.6,
    h: 1.2
  },
  {
    id: 'handen-die-beschermen',
    title: 'Handen die beschermen',
    article: 19,
    articleName: 'Bescherming tegen geweld',
    text: 'Kinderen worden beschermd tegen elke vorm van geweld, mishandeling en verwaarlozing.',
    style: 'hands',
    image: null,
    x: -9.5,
    y: 1.7,
    z: 6.82,
    nx: 0,
    nz: -1,
    w: 1.8,
    h: 1.2
  },
  {
    id: 'samen-sterk',
    title: 'Samen sterk',
    article: 15,
    articleName: 'Samen een club vormen',
    text: 'Kinderen mogen samenkomen en samen een club of vereniging vormen.',
    style: 'chain',
    image: null,
    x: 9.5,
    y: 1.7,
    z: 6.82,
    nx: 0,
    nz: -1,
    w: 1.8,
    h: 1.2
  },
  {
    id: 'ik-groei',
    title: 'Ik groei',
    article: 6,
    articleName: 'Leven en ontwikkeling',
    text: 'Elk kind heeft het recht om te leven en zich zo goed mogelijk te ontwikkelen.',
    style: 'growth',
    image: null,
    x: -13.82,
    y: 1.7,
    z: 0,
    nx: 1,
    nz: 0,
    w: 2.0,
    h: 1.3
  }
];

export const WALL_TEXTS = [
  {
    id: 'intro',
    x: 0,
    z: 6.82,
    nx: 0,
    nz: -1,
    w: 3.2,
    h: 1.6,
    lines: [
      'Kinderrechten',
      'Een virtuele tentoonstelling',
      'Tien werken, tien rechten uit het VN-Kinderrechtenverdrag'
    ]
  },
  {
    id: 'verdrag',
    x: 13.82,
    z: 0,
    nx: -1,
    nz: 0,
    w: 3.6,
    h: 1.8,
    lines: [
      '54 artikelen',
      '1989 aangenomen door de Verenigde Naties',
      'Sinds 1995 geldt het verdrag ook in Nederland'
    ]
  }
];

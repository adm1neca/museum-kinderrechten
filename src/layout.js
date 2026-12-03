// Pure hall data for the browser scene.

export const EYE_HEIGHT = 1.6;
export const PLAYER_RADIUS = 0.35;
export const VIEW_DISTANCE = 2.6;
export const WALL_THICKNESS = 0.3;

export const STYLES = [
  'faces',
  'name',
  'voice',
  'school',
  'kite',
  'home',
  'tree',
  'hands',
  'chain',
  'growth'
];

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

// ---- World-based museum data (M-03) ----

const DIRECTIONS = ['north', 'south', 'east', 'west'];
const WALL_KINDS = ['damask-groen', 'damask-rood'];
const FLOOR_KINDS = ['parquet'];
const OBJECT_TYPES = ['tussenwand', 'bank', 'reling', 'sokkel'];
const FACING_YAW = {
  north: 0,
  west: Math.PI / 2,
  south: Math.PI,
  east: -Math.PI / 2
};

function museumIsNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function museumIsPair(value) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    museumIsNumber(value[0]) &&
    museumIsNumber(value[1])
  );
}

function museumIsText(value) {
  return typeof value === 'string' && value.length > 0;
}

function museumFormat(value) {
  if (!museumIsNumber(value)) return String(value);
  return Number.isInteger(value) ? value.toFixed(1) : String(Math.round(value * 100) / 100);
}

function museumIntervalsOverlap(aMin, aMax, bMin, bMax) {
  return aMin < bMax - 1e-9 && bMin < aMax - 1e-9;
}

function museumIdLabel(item, index, kind) {
  const id = item && museumIsText(item.id) ? item.id : `#${index + 1}`;
  return `${kind} "${id}"`;
}

function museumValidImage(image) {
  return (
    typeof image === 'string' &&
    image.startsWith('art/') &&
    !image.includes('..') &&
    !image.includes('\\') &&
    /\.(jpg|jpeg|png|webp)$/i.test(image)
  );
}

function museumRoomBounds(room) {
  return {
    minX: room.x[0],
    maxX: room.x[1],
    minZ: room.z[0],
    maxZ: room.z[1]
  };
}

function sharedWallSegments(a, b) {
  const segments = [];

  if (
    Math.abs(a.x[1] - b.x[0]) <= 1e-9 ||
    Math.abs(b.x[1] - a.x[0]) <= 1e-9
  ) {
    const line = Math.abs(a.x[1] - b.x[0]) <= 1e-9 ? a.x[1] : b.x[1];
    const min = Math.max(a.z[0], b.z[0]);
    const max = Math.min(a.z[1], b.z[1]);
    if (max - min > 1e-9) segments.push({ axis: 'z', line, min, max });
  }

  if (
    Math.abs(a.z[1] - b.z[0]) <= 1e-9 ||
    Math.abs(b.z[1] - a.z[0]) <= 1e-9
  ) {
    const line = Math.abs(a.z[1] - b.z[0]) <= 1e-9 ? a.z[1] : b.z[1];
    const min = Math.max(a.x[0], b.x[0]);
    const max = Math.min(a.x[1], b.x[1]);
    if (max - min > 1e-9) segments.push({ axis: 'x', line, min, max });
  }

  return segments;
}

function doorwayGeometry(door, roomsById) {
  const between = door && door.between;
  if (!Array.isArray(between) || between.length !== 2) return null;

  const a = roomsById.get(between[0]);
  const b = roomsById.get(between[1]);
  if (!a || !b) return null;
  if (!museumIsPair(a.x) || !museumIsPair(a.z)) return null;
  if (!museumIsPair(b.x) || !museumIsPair(b.z)) return null;
  if (!museumIsNumber(door.at) || !museumIsNumber(door.width)) return null;

  const openingMin = door.at - door.width / 2;
  const openingMax = door.at + door.width / 2;
  const segments = sharedWallSegments(a, b);

  for (const segment of segments) {
    if (
      openingMin >= segment.min - 1e-9 &&
      openingMax <= segment.max + 1e-9
    ) {
      return {
        axis: segment.axis,
        line: segment.line,
        min: openingMin,
        max: openingMax,
        spanMin: segment.min,
        spanMax: segment.max
      };
    }
  }

  return null;
}

function faceForPlacement(item, roomsById, objectsById) {
  if (!museumIsText(item.room)) {
    return { error: '"room" ontbreekt of is geen tekst' };
  }

  const room = roomsById.get(item.room);
  if (!room) {
    return { error: `verwijst naar een onbekende kamer "${item.room}"` };
  }

  const hasWall = item.wall !== undefined && item.wall !== null;
  const hasObject = item.object !== undefined && item.object !== null;

  if (hasWall === hasObject) {
    return { error: 'moet op een "wall" of op een "object" met "side" hangen' };
  }

  if (hasWall) {
    if (!DIRECTIONS.includes(item.wall)) {
      return { error: `heeft een onbekende wand "${item.wall}"` };
    }
    if (!museumIsPair(room.x) || !museumIsPair(room.z)) {
      return { error: `hangt in een kamer met een ongeldige vorm` };
    }

    const minX = room.x[0];
    const maxX = room.x[1];
    const minZ = room.z[0];
    const maxZ = room.z[1];
    const half = WALL_THICKNESS / 2;
    const key = `wall:${room.id}:${item.wall}`;

    if (item.wall === 'north') {
      return {
        face: {
          kind: 'wall',
          key,
          wall: item.wall,
          axis: 'x',
          line: minZ + half,
          boundary: minZ,
          nx: 0,
          nz: 1,
          alongStart: minX,
          alongDir: 1,
          length: maxX - minX
        }
      };
    }
    if (item.wall === 'south') {
      return {
        face: {
          kind: 'wall',
          key,
          wall: item.wall,
          axis: 'x',
          line: maxZ - half,
          boundary: maxZ,
          nx: 0,
          nz: -1,
          alongStart: maxX,
          alongDir: -1,
          length: maxX - minX
        }
      };
    }
    if (item.wall === 'west') {
      return {
        face: {
          kind: 'wall',
          key,
          wall: item.wall,
          axis: 'z',
          line: minX + half,
          boundary: minX,
          nx: 1,
          nz: 0,
          alongStart: maxZ,
          alongDir: -1,
          length: maxZ - minZ
        }
      };
    }
    return {
      face: {
        kind: 'wall',
        key,
        wall: item.wall,
        axis: 'z',
        line: maxX - half,
        boundary: maxX,
        nx: -1,
        nz: 0,
        alongStart: minZ,
        alongDir: 1,
        length: maxZ - minZ
      }
    };
  }

  if (!DIRECTIONS.includes(item.side)) {
    return { error: `heeft een onbekende objectzijde "${item.side}"` };
  }
  if (!museumIsText(item.object)) {
    return { error: '"object" ontbreekt of is geen tekst' };
  }

  const object = objectsById.get(item.object);
  if (!object) {
    return { error: `verwijst naar een onbekend object "${item.object}"` };
  }
  if (object.room !== item.room) {
    return {
      error: `hangt op object "${item.object}" dat niet in kamer "${item.room}" staat`
    };
  }
  if (!museumIsPair(object.x) || !museumIsPair(object.z)) {
    return { error: `hangt op een object met een ongeldige vorm` };
  }

  const minX = object.x[0];
  const maxX = object.x[1];
  const minZ = object.z[0];
  const maxZ = object.z[1];
  const key = `object:${object.id}:${item.side}`;

  if (item.side === 'south') {
    return {
      face: {
        kind: 'object',
        key,
        object: object.id,
        side: item.side,
        axis: 'x',
        line: maxZ,
        nx: 0,
        nz: 1,
        alongStart: minX,
        alongDir: 1,
        length: maxX - minX
      }
    };
  }
  if (item.side === 'north') {
    return {
      face: {
        kind: 'object',
        key,
        object: object.id,
        side: item.side,
        axis: 'x',
        line: minZ,
        nx: 0,
        nz: -1,
        alongStart: maxX,
        alongDir: -1,
        length: maxX - minX
      }
    };
  }
  if (item.side === 'east') {
    return {
      face: {
        kind: 'object',
        key,
        object: object.id,
        side: item.side,
        axis: 'z',
        line: maxX,
        nx: 1,
        nz: 0,
        alongStart: maxZ,
        alongDir: -1,
        length: maxZ - minZ
      }
    };
  }
  return {
    face: {
      kind: 'object',
      key,
      object: object.id,
      side: item.side,
      axis: 'z',
      line: minX,
      nx: -1,
      nz: 0,
      alongStart: minZ,
      alongDir: 1,
      length: maxZ - minZ
    }
  };
}

function compiledPicture(item, roomsById, objectsById) {
  const placement = faceForPlacement(item, roomsById, objectsById);
  if (!placement.face) {
    throw new Error(`invalid placement for ${item.id}: ${placement.error}`);
  }

  const face = placement.face;
  const alongWorld = face.alongStart + face.alongDir * item.along;
  const x = face.axis === 'x' ? alongWorld : face.line + face.nx * 0.03;
  const z = face.axis === 'z' ? alongWorld : face.line + face.nz * 0.03;

  return {
    ...item,
    x,
    y: item.centerHeight,
    z,
    nx: face.nx,
    nz: face.nz,
    w: item.width,
    h: item.height
  };
}

function validatePicture(item, index, kind, context) {
  const { errors, roomsById, objectsById, doorGeometries } = context;
  const label = museumIdLabel(item, index, kind);

  if (!museumIsText(item.room)) {
    errors.push(`${label}: "room" ontbreekt of is geen tekst`);
  } else if (!roomsById.has(item.room)) {
    errors.push(`${label}: verwijst naar een onbekende kamer "${item.room}"`);
  }

  if (!museumIsNumber(item.along)) {
    errors.push(`${label}: "along" ontbreekt of is geen getal`);
  }
  if (!museumIsNumber(item.centerHeight)) {
    errors.push(`${label}: "centerHeight" ontbreekt of is geen getal`);
  }
  if (!museumIsNumber(item.width) || !(item.width > 0)) {
    errors.push(`${label}: "width" moet een positief getal zijn`);
  }
  if (!museumIsNumber(item.height) || !(item.height > 0)) {
    errors.push(`${label}: "height" moet een positief getal zijn`);
  }

  if (kind === 'Kunstwerk') {
    if (!museumIsText(item.title)) {
      errors.push(`${label}: "title" ontbreekt of is geen tekst`);
    }
    if (!Number.isInteger(item.article) || item.article < 1 || item.article > 54) {
      errors.push(`${label}: "article" moet een geheel getal van 1 tot en met 54 zijn`);
    }
    if (!museumIsText(item.articleName)) {
      errors.push(`${label}: "articleName" ontbreekt of is geen tekst`);
    }
    if (!museumIsText(item.text)) {
      errors.push(`${label}: "text" ontbreekt of is geen tekst`);
    }
    if (item.image === undefined) {
      errors.push(`${label}: "image" ontbreekt`);
    } else if (item.image !== null && !museumValidImage(item.image)) {
      errors.push(
        `${label}: "image" moet null zijn of een pad onder art/ eindigend op .jpg, .jpeg, .png of .webp`
      );
    }
    if (item.image === null && !STYLES.includes(item.style)) {
      errors.push(`${label}: onbekende stijl "${item.style}"`);
    }
  } else if (
    !Array.isArray(item.lines) ||
    item.lines.length === 0 ||
    !item.lines.every(museumIsText)
  ) {
    errors.push(`${label}: "lines" moet een niet-lege lijst met teksten zijn`);
  }

  const placement = faceForPlacement(item, roomsById, objectsById);
  if (placement.error) {
    errors.push(`${label}: ${placement.error}`);
    return null;
  }

  const face = placement.face;
  const room = roomsById.get(item.room);

  if (
    museumIsNumber(item.along) &&
    museumIsNumber(item.width) &&
    museumIsNumber(face.length)
  ) {
    const start = item.along - item.width / 2;
    const end = item.along + item.width / 2;
    if (start < -1e-9 || end > face.length + 1e-9) {
      const what = face.kind === 'wall' ? 'wand' : 'objectzijde';
      errors.push(
        `${label}: hangt buiten de ${what} (along ${museumFormat(item.along)}, ${what} is ${museumFormat(face.length)} m breed)`
      );
    }
  }

  if (
    room &&
    museumIsNumber(room.height) &&
    museumIsNumber(item.centerHeight) &&
    museumIsNumber(item.height)
  ) {
    const bottom = item.centerHeight - item.height / 2;
    const top = item.centerHeight + item.height / 2;
    if (bottom < 0.3 - 1e-9) {
      errors.push(
        `${label}: hangt te laag (onderkant ${museumFormat(bottom)} m, minstens 0.3 m nodig)`
      );
    }
    if (top > room.height - 0.3 + 1e-9) {
      errors.push(
        `${label}: hangt te hoog (bovenkant ${museumFormat(top)} m, maximaal ${museumFormat(room.height - 0.3)} m)`
      );
    }
  }

  if (
    face.kind === 'wall' &&
    museumIsNumber(item.along) &&
    museumIsNumber(item.width)
  ) {
    for (const door of doorGeometries) {
      if (!door) continue;
      if (door.axis !== face.axis) continue;
      if (Math.abs(door.line - face.boundary) > 1e-9) continue;
      if (!door.between.includes(item.room)) continue;

      const doorA = (door.min - face.alongStart) * face.alongDir;
      const doorB = (door.max - face.alongStart) * face.alongDir;
      const doorMin = Math.min(doorA, doorB);
      const doorMax = Math.max(doorA, doorB);
      const itemMin = item.along - item.width / 2;
      const itemMax = item.along + item.width / 2;

      let verticalOverlap = true;
      if (
        museumIsNumber(item.centerHeight) &&
        museumIsNumber(item.height) &&
        museumIsNumber(door.height)
      ) {
        verticalOverlap = museumIntervalsOverlap(
          item.centerHeight - item.height / 2,
          item.centerHeight + item.height / 2,
          0,
          door.height
        );
      }

      if (
        verticalOverlap &&
        museumIntervalsOverlap(itemMin, itemMax, doorMin, doorMax)
      ) {
        errors.push(`${label}: overlapt de deuropening in de wand`);
      }
    }
  }

  if (
    !museumIsNumber(item.along) ||
    !museumIsNumber(item.width) ||
    !museumIsText(item.id)
  ) {
    return null;
  }

  return {
    id: item.id,
    label,
    kind,
    face,
    along: item.along,
    width: item.width,
    centerHeight: item.centerHeight,
    height: item.height
  };
}

export function validateMuseum(cfg) {
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
    return ['Museum: de configuratie ontbreekt of is geen object'];
  }

  const errors = [];
  if (!museumIsText(cfg.title)) {
    errors.push('Museum: "title" ontbreekt of is geen tekst');
  }

  const rooms = Array.isArray(cfg.rooms) ? cfg.rooms : [];
  const doorways = Array.isArray(cfg.doorways) ? cfg.doorways : [];
  const objects = Array.isArray(cfg.objects) ? cfg.objects : [];
  const artworks = Array.isArray(cfg.artworks) ? cfg.artworks : [];
  const wallTexts = Array.isArray(cfg.wallTexts) ? cfg.wallTexts : [];

  if (!Array.isArray(cfg.rooms) || rooms.length === 0) {
    errors.push('Museum: "rooms" ontbreekt of is leeg');
  }
  if (!Array.isArray(cfg.doorways)) {
    errors.push('Museum: "doorways" ontbreekt of is geen lijst');
  }
  if (!Array.isArray(cfg.objects)) {
    errors.push('Museum: "objects" ontbreekt of is geen lijst');
  }
  if (!Array.isArray(cfg.artworks)) {
    errors.push('Museum: "artworks" ontbreekt of is geen lijst');
  }
  if (!Array.isArray(cfg.wallTexts)) {
    errors.push('Museum: "wallTexts" ontbreekt of is geen lijst');
  }

  const seenIds = new Map();
  function collectIds(list, kind) {
    for (let index = 0; index < list.length; index += 1) {
      const item = list[index] && typeof list[index] === 'object' ? list[index] : {};
      const label = museumIdLabel(item, index, kind);
      if (!museumIsText(item.id)) {
        errors.push(`${label}: "id" ontbreekt of is geen tekst`);
      } else if (seenIds.has(item.id)) {
        errors.push(`${label}: id komt dubbel voor (ook in ${seenIds.get(item.id)})`);
      } else {
        seenIds.set(item.id, kind);
      }
    }
  }
  collectIds(rooms, 'Kamer');
  collectIds(objects, 'Object');
  collectIds(artworks, 'Kunstwerk');
  collectIds(wallTexts, 'Wandtekst');

  const roomsById = new Map();
  for (const room of rooms) {
    if (room && museumIsText(room.id) && !roomsById.has(room.id)) {
      roomsById.set(room.id, room);
    }
  }
  const objectsById = new Map();
  for (const object of objects) {
    if (object && museumIsText(object.id) && !objectsById.has(object.id)) {
      objectsById.set(object.id, object);
    }
  }
  const artworkIds = new Set();
  for (const art of artworks) {
    if (art && museumIsText(art.id)) artworkIds.add(art.id);
  }

  for (let index = 0; index < rooms.length; index += 1) {
    const room = rooms[index] && typeof rooms[index] === 'object' ? rooms[index] : {};
    const label = museumIdLabel(room, index, 'Kamer');

    if (!museumIsText(room.name)) {
      errors.push(`${label}: "name" ontbreekt of is geen tekst`);
    }
    if (!museumIsPair(room.x)) {
      errors.push(`${label}: "x" moet twee getallen zijn`);
    } else if (!(room.x[0] < room.x[1])) {
      errors.push(`${label}: x[0] moet kleiner zijn dan x[1]`);
    }
    if (!museumIsPair(room.z)) {
      errors.push(`${label}: "z" moet twee getallen zijn`);
    } else if (!(room.z[0] < room.z[1])) {
      errors.push(`${label}: z[0] moet kleiner zijn dan z[1]`);
    }
    if (!museumIsNumber(room.height) || !(room.height > 2.4)) {
      errors.push(`${label}: de hoogte moet groter zijn dan 2.4 m`);
    }
    if (!WALL_KINDS.includes(room.walls)) {
      errors.push(`${label}: onbekende wandafwerking "${room.walls}"`);
    }
    if (!FLOOR_KINDS.includes(room.floor)) {
      errors.push(`${label}: onbekende vloer "${room.floor}"`);
    }
  }

  for (let i = 0; i < rooms.length; i += 1) {
    for (let j = i + 1; j < rooms.length; j += 1) {
      const a = rooms[i];
      const b = rooms[j];
      if (!a || !b || !museumIsPair(a.x) || !museumIsPair(a.z)) continue;
      if (!museumIsPair(b.x) || !museumIsPair(b.z)) continue;
      if (
        a.x[0] < b.x[1] &&
        b.x[0] < a.x[1] &&
        a.z[0] < b.z[1] &&
        b.z[0] < a.z[1]
      ) {
        errors.push(
          `Kamer "${a.id}": overlapt met kamer "${b.id}"`
        );
      }
    }
  }

  const doorGeometries = [];
  for (let index = 0; index < doorways.length; index += 1) {
    const door = doorways[index] && typeof doorways[index] === 'object' ? doorways[index] : {};
    const between = Array.isArray(door.between) ? door.between : null;
    const label = between && between.length === 2
      ? `Deuropening "${between[0]}"–"${between[1]}"`
      : `Deuropening #${index + 1}`;

    if (!between || between.length !== 2 || !between.every(museumIsText)) {
      errors.push(`${label}: "between" moet twee kamer-ids bevatten`);
    } else if (!between.every((id) => roomsById.has(id))) {
      errors.push(`${label}: verwijst naar een onbekende kamer`);
    }
    if (!museumIsNumber(door.at)) {
      errors.push(`${label}: "at" ontbreekt of is geen getal`);
    }
    if (!museumIsNumber(door.width) || !(door.width > 0)) {
      errors.push(`${label}: "width" moet een positief getal zijn`);
    }
    if (!museumIsNumber(door.height) || !(door.height > 0)) {
      errors.push(`${label}: "height" moet een positief getal zijn`);
    }

    const a = between && between[0] ? roomsById.get(between[0]) : null;
    const b = between && between[1] ? roomsById.get(between[1]) : null;
    if (
      a &&
      b &&
      museumIsPair(a.x) &&
      museumIsPair(a.z) &&
      museumIsPair(b.x) &&
      museumIsPair(b.z) &&
      museumIsNumber(door.at) &&
      museumIsNumber(door.width)
    ) {
      const segments = sharedWallSegments(a, b);
      if (segments.length === 0) {
        errors.push(`${label}: de kamers delen geen muur`);
      } else {
        const openingMin = door.at - door.width / 2;
        const openingMax = door.at + door.width / 2;
        const fits = segments.some(
          (segment) =>
            openingMin >= segment.min - 1e-9 &&
            openingMax <= segment.max + 1e-9
        );
        if (!fits) {
          errors.push(`${label}: de opening valt buiten de gedeelde muur`);
        }
      }

      if (
        museumIsNumber(door.height) &&
        museumIsNumber(a.height) &&
        museumIsNumber(b.height) &&
        (door.height >= a.height || door.height >= b.height)
      ) {
        errors.push(`${label}: de hoogte moet lager zijn dan beide kamers`);
      }
    }

    const geometry = doorwayGeometry(door, roomsById);
    if (geometry && between && between.length === 2) {
      doorGeometries.push({
        between,
        axis: geometry.axis,
        line: geometry.line,
        min: geometry.min,
        max: geometry.max,
        height: door.height
      });
    }
  }

  for (let index = 0; index < objects.length; index += 1) {
    const object = objects[index] && typeof objects[index] === 'object' ? objects[index] : {};
    const label = museumIdLabel(object, index, 'Object');

    if (!OBJECT_TYPES.includes(object.type)) {
      errors.push(`${label}: onbekend type "${object.type}"`);
    }
    if (!museumIsText(object.room)) {
      errors.push(`${label}: "room" ontbreekt of is geen tekst`);
    } else if (!roomsById.has(object.room)) {
      errors.push(`${label}: verwijst naar een onbekende kamer "${object.room}"`);
    }
    if (!museumIsPair(object.x)) {
      errors.push(`${label}: "x" moet twee getallen zijn`);
    } else if (!(object.x[0] < object.x[1])) {
      errors.push(`${label}: x[0] moet kleiner zijn dan x[1]`);
    }
    if (!museumIsPair(object.z)) {
      errors.push(`${label}: "z" moet twee getallen zijn`);
    } else if (!(object.z[0] < object.z[1])) {
      errors.push(`${label}: z[0] moet kleiner zijn dan z[1]`);
    }
    if (!museumIsNumber(object.height) || !(object.height > 0)) {
      errors.push(`${label}: "height" moet een positief getal zijn`);
    }

    const room = roomsById.get(object.room);
    if (
      room &&
      museumIsPair(room.x) &&
      museumIsPair(room.z) &&
      museumIsPair(object.x) &&
      museumIsPair(object.z)
    ) {
      if (
        object.x[0] < room.x[0] - 1e-9 ||
        object.x[1] > room.x[1] + 1e-9 ||
        object.z[0] < room.z[0] - 1e-9 ||
        object.z[1] > room.z[1] + 1e-9
      ) {
        errors.push(`${label}: ligt niet in kamer "${room.id}"`);
      }
    }
  }

  const pictureContext = { errors, roomsById, objectsById, doorGeometries };
  const pictures = [];
  for (let index = 0; index < artworks.length; index += 1) {
    const item = artworks[index] && typeof artworks[index] === 'object' ? artworks[index] : {};
    const info = validatePicture(item, index, 'Kunstwerk', pictureContext);
    if (info) pictures.push(info);
  }
  for (let index = 0; index < wallTexts.length; index += 1) {
    const item = wallTexts[index] && typeof wallTexts[index] === 'object' ? wallTexts[index] : {};
    const info = validatePicture(item, index, 'Wandtekst', pictureContext);
    if (info) pictures.push(info);
  }

  const faces = new Map();
  for (const picture of pictures) {
    if (!faces.has(picture.face.key)) faces.set(picture.face.key, []);
    faces.get(picture.face.key).push(picture);
  }

  for (const group of faces.values()) {
    group.sort((a, b) => a.along - a.width / 2 - (b.along - b.width / 2));
    for (let i = 0; i < group.length; i += 1) {
      for (let j = i + 1; j < group.length; j += 1) {
        const a = group[i];
        const b = group[j];
        const aMin = a.along - a.width / 2;
        const aMax = a.along + a.width / 2;
        const bMin = b.along - b.width / 2;
        const bMax = b.along + b.width / 2;

        let verticalOverlap = true;
        if (
          museumIsNumber(a.centerHeight) &&
          museumIsNumber(a.height) &&
          museumIsNumber(b.centerHeight) &&
          museumIsNumber(b.height)
        ) {
          verticalOverlap = museumIntervalsOverlap(
            a.centerHeight - a.height / 2,
            a.centerHeight + a.height / 2,
            b.centerHeight - b.height / 2,
            b.centerHeight + b.height / 2
          );
        }

        if (verticalOverlap && museumIntervalsOverlap(aMin, aMax, bMin, bMax)) {
          const what = b.face.kind === 'wall' ? 'wand' : 'objectzijde';
          errors.push(
            `${b.label}: overlapt met "${a.id}" op dezelfde ${what}`
          );
        }
      }
    }
  }

  if (!museumIsText(cfg.feature)) {
    errors.push('Museum: "feature" ontbreekt of is geen tekst');
  } else if (!artworkIds.has(cfg.feature)) {
    errors.push(
      `Museum: "feature" ("${cfg.feature}") verwijst niet naar een bestaand kunstwerk`
    );
  }

  if (!cfg.start || typeof cfg.start !== 'object' || Array.isArray(cfg.start)) {
    errors.push('Startpunt "start": ontbreekt of is geen object');
  } else {
    if (!museumIsText(cfg.start.room)) {
      errors.push('Startpunt "start": "room" ontbreekt of is geen tekst');
    } else if (!roomsById.has(cfg.start.room)) {
      errors.push('Startpunt "start": verwijst naar een onbekende kamer');
    }
    if (!museumIsNumber(cfg.start.x)) {
      errors.push('Startpunt "start": "x" ontbreekt of is geen getal');
    }
    if (!museumIsNumber(cfg.start.z)) {
      errors.push('Startpunt "start": "z" ontbreekt of is geen getal');
    }
    if (!DIRECTIONS.includes(cfg.start.facing)) {
      errors.push('Startpunt "start": "facing" is geen bekende richting');
    }
  }

  if (errors.length === 0) {
    const world = compileMuseum(cfg);
    for (const art of world.artworks) {
      const point = {
        x: art.x + art.nx * VIEW_DISTANCE,
        z: art.z + art.nz * VIEW_DISTANCE
      };
      if (!isWorldPointFree(world, point, PLAYER_RADIUS)) {
        errors.push(
          `Kunstwerk "${art.id}": het standpunt ${VIEW_DISTANCE} m voor het werk is niet bereikbaar`
        );
      }
    }
    if (!isWorldPointFree(world, world.start, PLAYER_RADIUS)) {
      errors.push(
        'Startpunt "start": ligt niet in een vrije ruimte of in een object'
      );
    }
  }

  return errors;
}

export function compileMuseum(cfg) {
  const roomsById = new Map();
  for (const room of cfg.rooms) roomsById.set(room.id, room);
  const objectsById = new Map();
  for (const object of cfg.objects) objectsById.set(object.id, object);

  const rooms = cfg.rooms.map((room) => ({
    id: room.id,
    name: room.name,
    x: [room.x[0], room.x[1]],
    z: [room.z[0], room.z[1]],
    minX: room.x[0],
    maxX: room.x[1],
    minZ: room.z[0],
    maxZ: room.z[1],
    height: room.height,
    walls: room.walls,
    floor: room.floor,
    interior: {
      minX: room.x[0] + WALL_THICKNESS / 2,
      maxX: room.x[1] - WALL_THICKNESS / 2,
      minZ: room.z[0] + WALL_THICKNESS / 2,
      maxZ: room.z[1] - WALL_THICKNESS / 2
    }
  }));

  const doorways = cfg.doorways.map((door) => {
    const geometry = doorwayGeometry(door, roomsById);
    return {
      between: [door.between[0], door.between[1]],
      rooms: [door.between[0], door.between[1]],
      at: door.at,
      width: door.width,
      height: door.height,
      axis: geometry.axis,
      line: geometry.line,
      min: geometry.min,
      max: geometry.max,
      span: [geometry.spanMin, geometry.spanMax],
      opening: { min: geometry.min, max: geometry.max }
    };
  });

  const obstacles = cfg.objects.map((object) => ({
    id: object.id,
    type: object.type,
    room: object.room,
    x: [object.x[0], object.x[1]],
    z: [object.z[0], object.z[1]],
    minX: object.x[0],
    maxX: object.x[1],
    minZ: object.z[0],
    maxZ: object.z[1],
    height: object.height
  }));

  const artworks = cfg.artworks.map((item) =>
    compiledPicture(item, roomsById, objectsById)
  );
  const wallTexts = cfg.wallTexts.map((item) =>
    compiledPicture(item, roomsById, objectsById)
  );

  return {
    title: cfg.title,
    rooms,
    doorways,
    obstacles,
    artworks,
    wallTexts,
    feature: cfg.feature,
    start: {
      x: cfg.start.x,
      z: cfg.start.z,
      yaw: FACING_YAW[cfg.start.facing] || 0,
      pitch: 0
    }
  };
}

export function worldWalkRects(world, radius = PLAYER_RADIUS) {
  const inset = WALL_THICKNESS / 2 + radius;
  const rects = [];

  for (const room of world.rooms) {
    const rect = {
      minX: room.minX + inset,
      maxX: room.maxX - inset,
      minZ: room.minZ + inset,
      maxZ: room.maxZ - inset
    };
    if (rect.minX <= rect.maxX && rect.minZ <= rect.maxZ) rects.push(rect);
  }

  for (const door of world.doorways) {
    const reach = WALL_THICKNESS / 2 + radius + 0.01;
    const alongMin = door.min + radius;
    const alongMax = door.max - radius;
    if (alongMax <= alongMin) continue;

    if (door.axis === 'x') {
      rects.push({
        minX: alongMin,
        maxX: alongMax,
        minZ: door.line - reach,
        maxZ: door.line + reach
      });
    } else {
      rects.push({
        minX: door.line - reach,
        maxX: door.line + reach,
        minZ: alongMin,
        maxZ: alongMax
      });
    }
  }

  return rects;
}

function museumPointInRect(x, z, rect) {
  return x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;
}

function museumNearestPoint(rects, x, z) {
  let best = { x, z };
  let bestDistance = Infinity;

  for (const rect of rects) {
    const nx = Math.min(Math.max(x, rect.minX), rect.maxX);
    const nz = Math.min(Math.max(z, rect.minZ), rect.maxZ);
    const distance = (nx - x) * (nx - x) + (nz - z) * (nz - z);
    if (distance < bestDistance) {
      best = { x: nx, z: nz };
      bestDistance = distance;
    }
  }

  return best;
}

export function resolveWorldPoint(world, p, radius = PLAYER_RADIUS) {
  const rects = worldWalkRects(world, radius);
  let x = p.x;
  let z = p.z;

  if (!rects.some((rect) => museumPointInRect(x, z, rect))) {
    const nearest = museumNearestPoint(rects, x, z);
    x = nearest.x;
    z = nearest.z;
  }

  for (const obstacle of world.obstacles) {
    const minX = obstacle.minX - radius;
    const maxX = obstacle.maxX + radius;
    const minZ = obstacle.minZ - radius;
    const maxZ = obstacle.maxZ + radius;

    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const toWest = x - minX;
      const toEast = maxX - x;
      const toNorth = z - minZ;
      const toSouth = maxZ - z;
      const least = Math.min(toWest, toEast, toNorth, toSouth);

      if (least === toWest) {
        x = minX;
      } else if (least === toEast) {
        x = maxX;
      } else if (least === toNorth) {
        z = minZ;
      } else {
        z = maxZ;
      }
    }
  }

  if (!rects.some((rect) => museumPointInRect(x, z, rect))) {
    const nearest = museumNearestPoint(rects, x, z);
    x = nearest.x;
    z = nearest.z;
  }

  return { x, z };
}

export function isWorldPointFree(world, p, radius = PLAYER_RADIUS) {
  const resolved = resolveWorldPoint(world, p, radius);
  return (
    Math.abs(resolved.x - p.x) <= 1e-9 &&
    Math.abs(resolved.z - p.z) <= 1e-9
  );
}

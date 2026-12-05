import test from 'node:test';
import assert from 'node:assert/strict';

import { validateMuseum } from '../src/layout.js';

function baseConfig() {
  return {
    title: 'Testmuseum',
    start: { room: 'a', x: 5, z: 4, facing: 'north' },
    rooms: [
      { id: 'a', name: 'A', x: [0, 10], z: [0, 6], height: 3, walls: 'damask-groen', floor: 'parquet' },
      { id: 'b', name: 'B', x: [10, 14], z: [1, 5], height: 3, walls: 'damask-rood', floor: 'parquet' }
    ],
    doorways: [
      { between: ['a', 'b'], at: 3, width: 1.2, height: 2.2 }
    ],
    objects: [
      { id: 'bench', type: 'bank', room: 'a', x: [7, 8], z: [2, 3], height: 0.5 }
    ],
    artworks: [
      {
        id: 'art1',
        title: 'Kunst',
        article: 2,
        articleName: 'Naam',
        text: 'Tekst',
        room: 'a',
        wall: 'north',
        along: 2,
        centerHeight: 1.8,
        width: 1,
        height: 1,
        image: null,
        style: 'faces'
      }
    ],
    feature: 'art1',
    wallTexts: [
      {
        id: 'tekst1',
        room: 'a',
        wall: 'south',
        along: 5,
        centerHeight: 1.5,
        width: 2,
        height: 1,
        lines: ['Hallo']
      }
    ]
  };
}

function clone(config) {
  return JSON.parse(JSON.stringify(config));
}

function errorsFor(config) {
  return validateMuseum(config);
}

function assertNamedError(config, id) {
  const errors = errorsFor(config);
  assert.ok(errors.length > 0, 'expected at least one validation error');
  assert.ok(
    errors.some((message) => message.includes(`"${id}"`)),
    `expected an error naming "${id}", got: ${errors.join(' | ')}`
  );
}

test('base_config_is_valid', () => {
  assert.deepEqual(errorsFor(baseConfig()), []);
});

test('picture_past_the_end_of_its_wall', () => {
  const config = baseConfig();
  config.artworks[0].along = 12;
  assertNamedError(config, 'art1');
});

test('two_overlapping_pictures', () => {
  const config = baseConfig();
  const second = clone(config.artworks[0]);
  second.id = 'art2';
  second.along = 2.2;
  config.artworks.push(second);
  assertNamedError(config, 'art2');
});

test('picture_over_a_doorway', () => {
  const config = baseConfig();
  const art = config.artworks[0];
  delete art.wall;
  art.wall = 'east';
  art.along = 3;
  assertNamedError(config, 'art1');
});

test('unknown_style', () => {
  const config = baseConfig();
  config.artworks[0].style = 'onbekend';
  assertNamedError(config, 'art1');
});

test('two_overlapping_rooms', () => {
  const config = baseConfig();
  config.rooms[1].x = [9, 14];
  config.doorways = [];
  assertNamedError(config, 'a');
});

test('doorway_not_on_a_shared_wall', () => {
  const config = baseConfig();
  config.rooms[1].x = [11, 14];
  assertNamedError(config, 'a');
});

test('missing_field', () => {
  const config = baseConfig();
  delete config.artworks[0].title;
  assertNamedError(config, 'art1');
});

test('duplicate_id', () => {
  const config = baseConfig();
  config.objects[0].id = 'art1';
  assertNamedError(config, 'art1');
});

test('bad_image_path', () => {
  const config = baseConfig();
  config.artworks[0].image = 'pictures/art1.gif';
  assertNamedError(config, 'art1');
});

test('start_inside_an_object', () => {
  const config = baseConfig();
  config.start.x = 7.5;
  config.start.z = 2.5;
  assertNamedError(config, 'start');
});

test('embedded_data_uri_is_valid_only_when_embedded', () => {
  const config = baseConfig();
  config.artworks[0].image = 'data:image/png;base64,iVBORw0KGgo=';

  assert.deepEqual(validateMuseum(config, { embedded: true }), []);
  assertNamedError(config, 'art1');
  assert.deepEqual(errorsFor(config), validateMuseum(config, { embedded: false }));
});

test('embedded_rejects_unsupported_data_uri', () => {
  const config = baseConfig();
  config.artworks[0].image = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

  assertNamedError(config, 'art1');
  assert.ok(validateMuseum(config, { embedded: true }).length > 0);
});

test('frame_reaching_into_the_panelling', () => {
  const config = baseConfig();
  // picture bottom 1.1 m; the feature frame (0.18 m) would reach 0.92 m
  config.artworks[0].centerHeight = 1.6;
  assertNamedError(config, 'art1');

  // a normal 0.14 m frame at the same position: 1.1 - 0.14 = 0.96 m, still too low
  const other = clone(config.artworks[0]);
  other.id = 'art2';
  other.along = 6;
  other.centerHeight = 1.8;
  config.artworks.push(other);
  config.feature = 'art2';
  assertNamedError(config, 'art1');

  config.artworks[0].centerHeight = 1.7; // bottom 1.2, frame bottom 1.06
  assert.deepEqual(errorsFor(config), []);
});

test('frame_reaching_the_cornice', () => {
  const config = baseConfig();
  // room height 3: frame top must be at most 2.65 m; picture top 2.5 + 0.18
  config.artworks[0].centerHeight = 2.0;
  assertNamedError(config, 'art1');
  config.artworks[0].height = 0.8;
  config.artworks[0].centerHeight = 2.0; // top 2.4 + 0.18 = 2.58
  assert.deepEqual(errorsFor(config), []);
});

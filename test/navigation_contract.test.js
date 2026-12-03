import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileMuseum } from '../src/layout.js';
import {
  artworkIdFromObject,
  artworkInView,
  closeViewFor,
  dutchCountWord,
  isFree,
  nextArtworkId,
  poseForLink,
  poseForRoom,
  viewpointFor,
  welcomeSentence
} from '../src/nav.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const config = JSON.parse(readFileSync(join(ROOT, 'museum.json'), 'utf8'));
const world = compileMuseum(config);

test('artwork_in_view_finds_the_work_at_its_viewpoint', () => {
  for (const art of world.artworks) {
    const viewpoint = viewpointFor(world, art);
    const found = artworkInView(world, viewpoint, viewpoint.yaw);
    assert.equal(found && found.id, art.id, art.id);
  }
});

test('artwork_in_view_ignores_works_behind_the_camera', () => {
  const art = world.artworks[0];
  const viewpoint = viewpointFor(world, art);
  const turned = { ...viewpoint, yaw: viewpoint.yaw + Math.PI };
  const found = artworkInView(world, turned, turned.yaw);
  assert.notEqual(found && found.id, art.id);
});

test('next_and_previous_artworks_wrap', () => {
  const ids = world.artworks.map((art) => art.id);
  assert.equal(nextArtworkId(world, null, 1), ids[0]);
  assert.equal(nextArtworkId(world, null, -1), ids[ids.length - 1]);
  assert.equal(nextArtworkId(world, ids[ids.length - 1], 1), ids[0]);
  assert.equal(nextArtworkId(world, ids[0], -1), ids[ids.length - 1]);
  assert.equal(nextArtworkId(world, ids[1], 1), ids[2]);
});

test('dutch_count_words_cover_one_to_twenty_then_digits', () => {
  assert.equal(dutchCountWord(1), 'één');
  assert.equal(dutchCountWord(2), 'twee');
  assert.equal(dutchCountWord(11), 'elf');
  assert.equal(dutchCountWord(20), 'twintig');
  assert.equal(dutchCountWord(21), '21');
});

test('welcome_sentence_uses_the_world_counts', () => {
  assert.equal(
    welcomeSentence(world),
    'Loop door de zalen en bekijk elf werken over de rechten van kinderen.'
  );
});

test('every_resolved_close_view_is_free', () => {
  for (const art of world.artworks) {
    const close = closeViewFor(world, art, 60);
    assert.ok(isFree(world, close), `${art.id} close view is not free`);
  }
});

test('every_room_link_pose_is_free', () => {
  for (const room of world.rooms) {
    const pose = poseForRoom(world, room.id);
    assert.ok(pose, room.id);
    assert.ok(isFree(world, pose), `${room.id} link pose is not free`);
  }
});

test('pose_for_link_handles_artworks_rooms_and_unknown_ids', () => {
  const art = world.artworks[0];
  const artPose = poseForLink(world, art.id);
  assert.ok(artPose);
  assert.ok(isFree(world, artPose));

  const roomPose = poseForLink(world, world.rooms[0].id);
  assert.ok(roomPose);
  assert.ok(isFree(world, roomPose));

  assert.equal(poseForLink(world, 'does-not-exist'), null);
});

test('artwork_id_is_found_on_the_hit_object_or_its_parent', () => {
  const hit = { userData: { artworkId: 'iedereen-telt' }, parent: null };
  assert.equal(artworkIdFromObject(hit), 'iedereen-telt');
  assert.equal(artworkIdFromObject({ userData: {}, parent: hit }), 'iedereen-telt');
  assert.equal(artworkIdFromObject({ userData: {}, parent: null }), null);
});

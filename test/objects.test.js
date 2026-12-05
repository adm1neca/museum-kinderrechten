import test from 'node:test';
import assert from 'node:assert/strict';

import { relingLayout, sokkelPieces, uncoveredSpans } from '../src/layout.js';

function close(actual, expected) {
  assert.ok(
    Math.abs(actual - expected) <= 1e-9,
    `${actual} is not close to ${expected}`
  );
}

test('uncovered_spans_subtracts_an_earlier_room', () => {
  assert.deepEqual(uncoveredSpans([-9, 7], [[-7, 7]]), [[-9, -7]]);
});

test('uncovered_spans_clips_merges_and_covers', () => {
  assert.deepEqual(uncoveredSpans([0, 10], []), [[0, 10]]);
  assert.deepEqual(uncoveredSpans([0, 10], [[0, 10]]), []);
  assert.deepEqual(
    uncoveredSpans([0, 10], [[-5, 2], [2, 4], [8, 12]]),
    [[4, 8]]
  );
  assert.deepEqual(uncoveredSpans([0, 10], [[10, 12]]), [[0, 10]]);
});

test('reling_posts_sit_at_the_ends_of_the_long_side', () => {
  const layout = relingLayout({ x: [-1.4, 1.4], z: [-5.7, -5.6] }, 0.06);

  assert.equal(layout.axis, 'x');
  assert.equal(layout.posts.length, 2);
  close(layout.posts[0].x, -1.34);
  close(layout.posts[0].z, -5.65);
  close(layout.posts[1].x, 1.34);
  close(layout.posts[1].z, -5.65);
  close(layout.railLength, 2.68);
});

test('reling_posts_follow_a_deep_footprint', () => {
  const layout = relingLayout({ x: [2, 2.1], z: [-2, 2] }, 0.05);

  assert.equal(layout.axis, 'z');
  close(layout.posts[0].x, 2.05);
  close(layout.posts[0].z, -1.95);
  close(layout.posts[1].x, 2.05);
  close(layout.posts[1].z, 1.95);
  close(layout.railLength, 3.9);
});

test('sokkel_pieces_of_a_tiny_pedestal_stay_inside_the_footprint', () => {
  const pieces = sokkelPieces(0.08, 0.08, 0.15);
  close(pieces.edge * 2 + pieces.body, 0.15);
  assert.ok(pieces.body > 0);
  for (const part of [pieces.base, pieces.mid, pieces.cap]) {
    assert.ok(part.width <= 0.08 + 1e-9 && part.depth <= 0.08 + 1e-9);
    assert.ok(part.width > 0 && part.depth > 0);
  }
});

test('sokkel_pieces_of_a_normal_pedestal_end_at_its_height', () => {
  const pieces = sokkelPieces(0.5, 0.4, 1.1);
  close(pieces.edge * 2 + pieces.body, 1.1);
  close(pieces.mid.width, 0.45);
  close(pieces.cap.depth, 0.38);
});

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FEATURE_FRAME_WIDTH,
  FRAME_WIDTH,
  fitPicture,
  frameRingWidths,
  frameWidthFor
} from '../src/layout.js';

test('gilded_frames_use_14_cm_and_the_feature_uses_18_cm', () => {
  assert.equal(frameWidthFor('feature-work', 'ordinary-work'), FRAME_WIDTH);
  assert.equal(frameWidthFor('feature-work', 'feature-work'), FEATURE_FRAME_WIDTH);
  assert.ok(FRAME_WIDTH > 0.1 && FRAME_WIDTH < 0.2);
  assert.ok(FEATURE_FRAME_WIDTH > FRAME_WIDTH);
});

test('a_frame_is_five_nested_rings_that_fill_the_border_width', () => {
  for (const borderWidth of [FRAME_WIDTH, FEATURE_FRAME_WIDTH]) {
    const rings = frameRingWidths(borderWidth);
    assert.equal(rings.length, 5);
    assert.ok(rings.every((ring) => ring.width > 0));
    const total = rings.reduce((sum, ring) => sum + ring.width, 0);
    assert.ok(Math.abs(total - borderWidth) < 1e-9);
    assert.equal(rings[0].kind, 'outer-flat');
    assert.equal(rings[1].kind, 'cove');
    assert.equal(rings[2].kind, 'ornament');
    assert.equal(rings[3].kind, 'bead');
    assert.equal(rings[4].kind, 'inner-slip');
  }
});

test('a_real_picture_is_fitted_inside_the_artwork_box_without_distortion', () => {
  const wide = fitPicture(2.0, 1.0, 2.5);
  assert.ok(Math.abs(wide.width - 2.0) < 1e-9);
  assert.ok(Math.abs(wide.height - 0.8) < 1e-9);
  assert.ok(Math.abs(wide.width / wide.height - 2.5) < 1e-9);

  const tall = fitPicture(2.0, 1.0, 0.4);
  assert.ok(Math.abs(tall.width - 0.4) < 1e-9);
  assert.ok(Math.abs(tall.height - 1.0) < 1e-9);
  assert.ok(Math.abs(tall.width / tall.height - 0.4) < 1e-9);

  const exact = fitPicture(1.8, 1.2, 1.5);
  assert.ok(Math.abs(exact.width - 1.8) < 1e-9);
  assert.ok(Math.abs(exact.height - 1.2) < 1e-9);
});

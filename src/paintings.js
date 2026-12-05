// Procedural canvas textures for the gallery surfaces (browser only).

function paintCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function paintRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function paintByte(value) {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

// One half of the damask medallion. The caller draws it again mirrored.
function paintDamaskHalf(ctx) {
  // Upper acanthus leaf, sweeping out and curling back on itself.
  ctx.beginPath();
  ctx.moveTo(0.03, -0.04);
  ctx.bezierCurveTo(0.34, -0.22, 0.66, -0.46, 0.52, -0.72);
  ctx.bezierCurveTo(0.43, -0.88, 0.17, -0.80, 0.22, -0.62);
  ctx.bezierCurveTo(0.25, -0.50, 0.40, -0.55, 0.36, -0.65);
  ctx.bezierCurveTo(0.34, -0.72, 0.27, -0.70, 0.28, -0.62);
  ctx.bezierCurveTo(0.30, -0.48, 0.18, -0.26, 0.03, -0.04);
  ctx.closePath();
  ctx.fill();

  // Middle leaf, curling outward and down.
  ctx.beginPath();
  ctx.moveTo(0.03, 0.08);
  ctx.bezierCurveTo(0.34, 0.00, 0.62, 0.10, 0.56, 0.34);
  ctx.bezierCurveTo(0.51, 0.53, 0.28, 0.55, 0.27, 0.38);
  ctx.bezierCurveTo(0.26, 0.27, 0.40, 0.28, 0.39, 0.38);
  ctx.bezierCurveTo(0.38, 0.45, 0.31, 0.44, 0.32, 0.36);
  ctx.bezierCurveTo(0.33, 0.24, 0.20, 0.18, 0.03, 0.26);
  ctx.closePath();
  ctx.fill();

  // Lower leaf, turning toward the bottom point.
  ctx.beginPath();
  ctx.moveTo(0.03, 0.34);
  ctx.bezierCurveTo(0.28, 0.48, 0.38, 0.68, 0.25, 0.82);
  ctx.bezierCurveTo(0.15, 0.92, 0.02, 0.86, 0.05, 0.74);
  ctx.bezierCurveTo(0.07, 0.66, 0.16, 0.67, 0.15, 0.74);
  ctx.bezierCurveTo(0.14, 0.80, 0.08, 0.79, 0.09, 0.73);
  ctx.bezierCurveTo(0.11, 0.62, 0.06, 0.50, 0.03, 0.34);
  ctx.closePath();
  ctx.fill();

  // Fine tendrils between the leaves.
  ctx.lineWidth = 0.035;
  ctx.beginPath();
  ctx.moveTo(0.12, -0.40);
  ctx.bezierCurveTo(0.38, -0.30, 0.50, -0.12, 0.42, 0.06);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.10, 0.52);
  ctx.bezierCurveTo(0.30, 0.60, 0.42, 0.55, 0.46, 0.44);
  ctx.stroke();
}

function paintDamaskMotif(ctx, cx, cy, mw, mh, tone, detail) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Ogee cell of thin curved lines; neighbouring cells touch and weave together.
  ctx.save();
  ctx.scale(mw * 1.12, mh);
  ctx.strokeStyle = tone;
  ctx.lineWidth = 0.032;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.bezierCurveTo(0.62, -0.92, 1.0, -0.46, 0.82, 0.02);
  ctx.bezierCurveTo(0.68, 0.40, 0.34, 0.72, 0, 1);
  ctx.bezierCurveTo(-0.34, 0.72, -0.68, 0.40, -0.82, 0.02);
  ctx.bezierCurveTo(-1.0, -0.46, -0.62, -0.92, 0, -1);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Palmette: one half, then the same half mirrored.
  ctx.save();
  ctx.scale(mw, mh);
  ctx.fillStyle = tone;
  ctx.strokeStyle = tone;
  paintDamaskHalf(ctx);
  ctx.save();
  ctx.scale(-1, 1);
  paintDamaskHalf(ctx);
  ctx.restore();

  // Central bud and its seed dots.
  ctx.beginPath();
  ctx.moveTo(0, -0.30);
  ctx.bezierCurveTo(0.07, -0.16, 0.09, 0.06, 0.05, 0.26);
  ctx.lineTo(0, 0.34);
  ctx.lineTo(-0.05, 0.26);
  ctx.bezierCurveTo(-0.09, 0.06, -0.07, -0.16, 0, -0.30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -0.88, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0.90, 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Ground-tone veins cut into the leaves.
  ctx.strokeStyle = detail;
  ctx.lineWidth = 0.03;
  for (const side of [1, -1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(0.02, -0.12);
    ctx.bezierCurveTo(0.24, -0.28, 0.40, -0.46, 0.40, -0.62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.02, 0.10);
    ctx.bezierCurveTo(0.26, 0.06, 0.40, 0.14, 0.40, 0.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.02, 0.38);
    ctx.bezierCurveTo(0.18, 0.50, 0.24, 0.64, 0.18, 0.74);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(0, -0.22);
  ctx.lineTo(0, 0.24);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function paintWovenNoise(canvas, seed, amplitude, weave) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  const random = paintRandom(seed);

  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const index = (y * canvas.width + x) * 4;
      const thread = weave * (Math.sin(x * 2.1) + Math.cos(y * 1.7));
      const value = thread + (random() - 0.5) * amplitude;
      data[index] = paintByte(data[index] + value);
      data[index + 1] = paintByte(data[index + 1] + value);
      data[index + 2] = paintByte(data[index + 2] + value);
    }
  }

  ctx.putImageData(image, 0, 0);
}

export function createDamaskCanvases(size = 512, palette = null) {
  const colourCanvas = paintCanvas(size);
  const roughCanvas = paintCanvas(size);
  const colour = colourCanvas.getContext('2d', { willReadFrequently: true });
  const rough = roughCanvas.getContext('2d', { willReadFrequently: true });
  const tones = palette || {
    base: '#6f7d5e',
    motif: '#7f8b68',
    vein: '#6f7d5e'
  };

  colour.fillStyle = tones.base;
  colour.fillRect(0, 0, size, size);
  rough.fillStyle = '#e6e6e6';
  rough.fillRect(0, 0, size, size);

  // Two rows per repeat; alternate rows sit half a motif to the side.
  const cells = [];
  for (const x of [0.25, 0.75]) cells.push([x, 0.25]);
  for (const x of [0, 0.5, 1]) cells.push([x, 0.75]);

  const halfWidth = size * 0.225;
  const halfHeight = size * 0.255;

  for (const [x, y] of cells) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const cx = (x + dx) * size;
        const cy = (y + dy) * size;
        paintDamaskMotif(colour, cx, cy, halfWidth, halfHeight, tones.motif, tones.vein);
        paintDamaskMotif(rough, cx, cy, halfWidth, halfHeight, '#969696', '#e6e6e6');
      }
    }
  }

  paintWovenNoise(colourCanvas, 31, 5, 1.3);
  paintWovenNoise(roughCanvas, 32, 4, 0);

  return { map: colourCanvas, roughness: roughCanvas };
}

export function createMahoganyCanvases(size = 512) {
  const colourCanvas = paintCanvas(size);
  const roughCanvas = paintCanvas(size);
  const colour = colourCanvas.getContext('2d', { willReadFrequently: true });
  const rough = roughCanvas.getContext('2d', { willReadFrequently: true });
  const random = paintRandom(77);

  colour.fillStyle = '#4a2718';
  colour.fillRect(0, 0, size, size);
  rough.fillStyle = '#8a8a8a';
  rough.fillRect(0, 0, size, size);

  // Broad figure bands in the wood.
  for (let i = 0; i < 30; i += 1) {
    const y = random() * size;
    const height = 3 + random() * 12;
    const alpha = 0.06 + random() * 0.07;
    colour.fillStyle = random() < 0.5
      ? `rgba(20, 9, 4, ${alpha})`
      : `rgba(126, 72, 46, ${alpha})`;
    colour.fillRect(0, y, size, height);
    rough.fillStyle = `rgba(168, 168, 168, ${alpha})`;
    rough.fillRect(0, y, size, height);
  }

  // Fine grain lines running along the member.
  for (let i = 0; i < 230; i += 1) {
    const y = random() * size;
    const amplitude = 0.8 + random() * 3.4;
    const phase = random() * Math.PI * 2;
    const frequency = 1 + random() * 3;
    const light = random() < 0.4;
    const alpha = 0.05 + random() * 0.16;
    const width = 0.5 + random() * 1.3;

    const stroke = (ctx, style) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const yy = y + Math.sin((x / size) * Math.PI * 2 * frequency + phase) * amplitude;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    };

    stroke(colour, light
      ? `rgba(150, 96, 64, ${alpha})`
      : `rgba(22, 9, 4, ${alpha})`);
    stroke(rough, `rgba(196, 196, 196, ${alpha * 1.6})`);
  }

  // Open pores as short dark flecks.
  for (let i = 0; i < 800; i += 1) {
    const x = random() * size;
    const y = random() * size;
    colour.fillStyle = `rgba(18, 8, 4, ${0.08 + random() * 0.18})`;
    colour.fillRect(x, y, 2 + random() * 7, 0.7);
  }

  return { map: colourCanvas, roughness: roughCanvas };
}

function paintParquetPlank(colour, rough, x, y, length, width, fill, roughFill, lines, size) {
  const draw = (px) => {
    colour.save();
    rough.save();
    colour.beginPath();
    colour.rect(px + 0.7, y + 0.7, length - 1.4, width - 1.4);
    colour.clip();
    rough.beginPath();
    rough.rect(px + 0.7, y + 0.7, length - 1.4, width - 1.4);
    rough.clip();
    colour.fillStyle = fill;
    colour.fillRect(px, y, length, width);
    rough.fillStyle = roughFill;
    rough.fillRect(px, y, length, width);

    for (const line of lines) {
      const gy = y + width * line.offset;
      const path = (ctx) => {
        ctx.beginPath();
        for (let gx = 0; gx <= length; gx += 10) {
          const yy = gy + Math.sin((gx / length) * Math.PI * 2 * line.frequency + line.phase) * line.amplitude;
          if (gx === 0) ctx.moveTo(px + gx, yy);
          else ctx.lineTo(px + gx, yy);
        }
        ctx.stroke();
      };

      colour.strokeStyle = line.light
        ? `rgba(190, 154, 112, ${line.alpha})`
        : `rgba(72, 48, 28, ${line.alpha})`;
      colour.lineWidth = line.width;
      path(colour);
      rough.strokeStyle = `rgba(184, 184, 184, ${line.alpha * 1.8})`;
      rough.lineWidth = line.width;
      path(rough);
    }

    colour.restore();
    rough.restore();
  };

  draw(x);
  if (x < 0) draw(x + size);
  if (x + length > size) draw(x - size);
}

export function createParquetCanvases(size = 1024) {
  const colourCanvas = paintCanvas(size);
  const roughCanvas = paintCanvas(size);
  const colour = colourCanvas.getContext('2d', { willReadFrequently: true });
  const rough = roughCanvas.getContext('2d', { willReadFrequently: true });
  const random = paintRandom(202);

  const metres = 2.2;
  const plankWidth = 64;
  const rows = Math.round(size / plankWidth);
  const base = [150, 116, 80];

  colour.fillStyle = 'rgb(56, 38, 24)';
  colour.fillRect(0, 0, size, size);
  rough.fillStyle = 'rgb(148, 148, 148)';
  rough.fillRect(0, 0, size, size);

  const minLength = (1.2 / metres) * size;
  const maxLength = (2.0 / metres) * size;

  for (let row = 0; row < rows; row += 1) {
    const y = row * plankWidth;
    let x = -random() * maxLength;

    while (x < size) {
      const length = minLength + random() * (maxLength - minLength);
      const factor = 0.94 + random() * 0.12;
      const fill = `rgb(${Math.round(base[0] * factor)}, ${Math.round(base[1] * factor)}, ${Math.round(base[2] * factor)})`;
      const roughFill = `rgb(${Math.round(138 + (factor - 1) * 90)}, ${Math.round(138 + (factor - 1) * 90)}, ${Math.round(138 + (factor - 1) * 90)})`;
      const lines = [];
      const count = 7 + Math.floor(random() * 6);

      for (let i = 0; i < count; i += 1) {
        lines.push({
          offset: 0.08 + random() * 0.84,
          amplitude: 0.6 + random() * 1.5,
          phase: random() * Math.PI * 2,
          frequency: 1 + random() * 2,
          alpha: 0.04 + random() * 0.09,
          width: 0.5 + random() * 0.8,
          light: random() < 0.25
        });
      }

      paintParquetPlank(colour, rough, x, y, length, plankWidth, fill, roughFill, lines, size);
      x += length;
    }
  }

  return { map: colourCanvas, roughness: roughCanvas };
}

export function createPlasterCanvases(size = 256) {
  const colourCanvas = paintCanvas(size);
  const roughCanvas = paintCanvas(size);
  const colour = colourCanvas.getContext('2d', { willReadFrequently: true });
  const rough = roughCanvas.getContext('2d', { willReadFrequently: true });
  const random = paintRandom(404);

  colour.fillStyle = '#e9dfcb';
  colour.fillRect(0, 0, size, size);
  rough.fillStyle = '#f0f0f0';
  rough.fillRect(0, 0, size, size);

  for (let i = 0; i < 700; i += 1) {
    const alpha = 0.02 + random() * 0.05;
    colour.fillStyle = random() < 0.5
      ? `rgba(206, 190, 162, ${alpha})`
      : `rgba(255, 250, 238, ${alpha})`;
    const radius = 2 + random() * 10;
    colour.beginPath();
    colour.arc(random() * size, random() * size, radius, 0, Math.PI * 2);
    colour.fill();
  }

  paintWovenNoise(colourCanvas, 405, 4, 0.3);

  return { map: colourCanvas, roughness: roughCanvas };
}

function paintFrameLeaf(ctx, size, angle) {
  ctx.save();
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * 0.08, -size * 0.10, size * 0.26, -size * 0.15, size * 0.42, 0);
  ctx.bezierCurveTo(size * 0.26, size * 0.15, size * 0.08, size * 0.10, 0, 0);
  ctx.closePath();

  const fill = ctx.createLinearGradient(0, -size * 0.12, size * 0.42, size * 0.12);
  fill.addColorStop(0, '#f4f4f4');
  fill.addColorStop(0.45, '#d2d2d2');
  fill.addColorStop(1, '#8c8c8c');
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.strokeStyle = '#5f5f5f';
  ctx.lineWidth = size * 0.012;
  ctx.beginPath();
  ctx.moveTo(size * 0.03, 0);
  ctx.quadraticCurveTo(size * 0.21, size * 0.035, size * 0.39, 0);
  ctx.stroke();
  ctx.restore();
}

function paintFrameBead(ctx, size, cx, cy, radius) {
  const bead = ctx.createRadialGradient(
    cx - radius * 0.25,
    cy - radius * 0.25,
    radius * 0.08,
    cx,
    cy,
    radius
  );
  bead.addColorStop(0, '#ffffff');
  bead.addColorStop(0.45, '#e2e2e2');
  bead.addColorStop(0.82, '#9a9a9a');
  bead.addColorStop(1, '#626262');
  ctx.fillStyle = bead;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintFrameOrnamentBump(size) {
  const canvas = paintCanvas(size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const random = paintRandom(707);

  ctx.fillStyle = '#7c7c7c';
  ctx.fillRect(0, 0, size, size);

  // One rosette of acanthus leaves around a raised bead. Draw the motif
  // nine times so the repeated tile joins without a seam.
  const motif = (cx, cy) => {
    for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      paintFrameLeaf(ctx, size, angle);
    }
    paintFrameBead(ctx, size, 0, 0, size * 0.15);
  };

  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      ctx.save();
      ctx.translate(size / 2 + dx * size, size / 2 + dy * size);
      motif(0, 0);
      ctx.restore();
    }
  }

  // Four small beads in the gaps between rosettes.
  for (const [fx, fy] of [[0, 0], [0.5, 0.5], [1, 0], [0.5, -0.5]]) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        ctx.save();
        ctx.translate(fx * size + dx * size, fy * size + dy * size);
        paintFrameBead(ctx, size, 0, 0, size * 0.035);
        ctx.restore();
      }
    }
  }

  // Worn gilding: shallow pits and tool marks across the raised ornament.
  for (let i = 0; i < 90; i += 1) {
    ctx.strokeStyle = random() < 0.5
      ? `rgba(64, 64, 64, ${0.08 + random() * 0.14})`
      : `rgba(226, 226, 226, ${0.05 + random() * 0.12})`;
    ctx.lineWidth = 0.6 + random() * 1.8;
    const x = random() * size;
    const y = random() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3 + random() * 12, y + (random() - 0.5) * 5);
    ctx.stroke();
  }

  paintWovenNoise(canvas, 708, 9, 0.5);
  return canvas;
}

function paintNormalFromHeight(heightCanvas, strength) {
  const size = heightCanvas.width;
  const source = heightCanvas
    .getContext('2d', { willReadFrequently: true })
    .getImageData(0, 0, size, size).data;
  const canvas = paintCanvas(size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = ctx.createImageData(size, size);
  const data = image.data;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const heightAt = (px, py) => {
        const wrapX = (px + size) % size;
        const wrapY = (py + size) % size;
        return source[(wrapY * size + wrapX) * 4] / 255;
      };
      const dx = (heightAt(x + 1, y) - heightAt(x - 1, y)) * strength;
      const dy = (heightAt(x, y + 1) - heightAt(x, y - 1)) * strength;
      const length = Math.hypot(dx, dy, 1);
      const index = (y * size + x) * 4;
      data[index] = paintByte((-dx / length * 0.5 + 0.5) * 255);
      data[index + 1] = paintByte((-dy / length * 0.5 + 0.5) * 255);
      data[index + 2] = paintByte((1 / length * 0.5 + 0.5) * 255);
      data[index + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
}

function paintFrameRoughness(size) {
  const canvas = paintCanvas(size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const random = paintRandom(709);

  ctx.fillStyle = '#cccccc';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i += 1) {
    const light = random() < 0.5;
    ctx.fillStyle = light
      ? `rgba(255, 255, 255, ${0.04 + random() * 0.08})`
      : `rgba(92, 92, 92, ${0.03 + random() * 0.07})`;
    const width = 8 + random() * size * 0.3;
    const height = 2 + random() * size * 0.1;
    ctx.save();
    ctx.translate(random() * size, random() * size);
    ctx.rotate((random() - 0.5) * 0.5);
    ctx.fillRect(-width / 2, -height / 2, width, height);
    ctx.restore();
  }

  paintWovenNoise(canvas, 710, 14, 0);
  return canvas;
}

export function createFrameOrnamentCanvases(size = 512) {
  const bump = paintFrameOrnamentBump(size);
  return {
    bump,
    normal: paintNormalFromHeight(bump, 4.2),
    roughness: paintFrameRoughness(size)
  };
}

// ---- Example crayon paintings, museum labels and wall texts (M-06) ----

const PAINT_DISPLAY = '"Bricolage Grotesque", "Atkinson Hyperlegible", system-ui, sans-serif';
const PAINT_BODY = '"Atkinson Hyperlegible", system-ui, sans-serif';
const PAINT_INK = '#332c25';
const PAINT_PAPER = '#f7f1e3';

function paintHash32(value) {
  let hash = 2166136261 >>> 0;
  const text = String(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}

// mulberry32: small deterministic seeded random generator for one artwork.
function paintMulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function paintCirclePath(cx, cy, radius) {
  return (ctx) => {
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  };
}

function paintRectPath(x, y, width, height) {
  return (ctx) => {
    ctx.rect(x, y, width, height);
  };
}

function paintPolygonPath(points) {
  return (ctx) => {
    ctx.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index += 1) {
      ctx.lineTo(points[index][0], points[index][1]);
    }
    ctx.closePath();
  };
}

function paintHeartPath(cx, cy, size) {
  return (ctx) => {
    ctx.moveTo(cx, cy + size * 0.8);
    ctx.bezierCurveTo(cx - size * 1.2, cy, cx - size * 0.78, cy - size, cx, cy - size * 0.32);
    ctx.bezierCurveTo(cx + size * 0.78, cy - size, cx + size * 1.2, cy, cx, cy + size * 0.8);
    ctx.closePath();
  };
}

function paintStarPath(cx, cy, radius) {
  return (ctx) => {
    for (let index = 0; index < 10; index += 1) {
      const length = index % 2 === 0 ? radius : radius * 0.45;
      const angle = -Math.PI / 2 + (index / 10) * Math.PI * 2;
      const x = cx + Math.cos(angle) * length;
      const y = cy + Math.sin(angle) * length;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };
}

function paintCrescentPath(cx, cy, radius, shift) {
  return (ctx) => {
    ctx.arc(cx, cy, radius, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(cx + shift, cy, radius * 0.94, Math.PI * 1.68, Math.PI * 0.32, true);
    ctx.closePath();
  };
}

function paintPaper(ctx, width, height, random) {
  ctx.fillStyle = PAINT_PAPER;
  ctx.fillRect(0, 0, width, height);

  for (let index = 0; index < 3600; index += 1) {
    const alpha = 0.015 + random() * 0.05;
    ctx.fillStyle = random() < 0.5
      ? `rgba(120, 96, 66, ${alpha})`
      : `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(random() * width, random() * height, 0.4 + random() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Crayon fill: clip to the shape, then lay thin diagonal strokes over it.
function paintCrayonFill(ctx, random, path, colour, box) {
  ctx.save();
  ctx.beginPath();
  path(ctx);
  ctx.clip();
  const [x, y, width, height] = box;
  ctx.strokeStyle = colour;
  ctx.globalAlpha = 0.58 + random() * 0.22;
  ctx.lineWidth = 2 + random() * 1.4;
  ctx.lineCap = 'round';
  const step = 6;
  for (let offset = -height; offset <= width + height; offset += step) {
    const jitter = (random() - 0.5) * 4;
    ctx.beginPath();
    ctx.moveTo(x + offset + jitter, y);
    ctx.lineTo(x + offset - height + jitter, y + height);
    ctx.stroke();
  }
  ctx.restore();
}

function paintCrayonOutline(ctx, random, path, colour = PAINT_INK, width = 6) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = colour;
  for (let pass = 0; pass < 2; pass += 1) {
    ctx.save();
    ctx.translate((random() - 0.5) * 3.5, (random() - 0.5) * 3.5);
    ctx.globalAlpha = 0.72 - pass * 0.24;
    ctx.lineWidth = Math.max(1, width - pass * 1.4);
    ctx.beginPath();
    path(ctx);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function paintCrayonShape(ctx, random, path, colour, box, outline = PAINT_INK, width = 6) {
  paintCrayonFill(ctx, random, path, colour, box);
  paintCrayonOutline(ctx, random, path, outline, width);
}

function paintCrayonLine(ctx, random, points, colour, width = 6) {
  for (let pass = 0; pass < 2; pass += 1) {
    ctx.save();
    ctx.translate(pass === 0 ? 0 : (random() - 0.5) * 2.4, pass === 0 ? 0 : (random() - 0.5) * 2.4);
    ctx.strokeStyle = colour;
    ctx.lineWidth = Math.max(1, width - pass);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.9 - pass * 0.35;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index += 1) {
      ctx.lineTo(points[index][0], points[index][1]);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function paintSun(ctx, random, cx, cy, radius) {
  paintCrayonShape(
    ctx,
    random,
    paintCirclePath(cx, cy, radius),
    '#f5c542',
    [cx - radius, cy - radius, radius * 2, radius * 2],
    '#9a6a23',
    4
  );
  ctx.save();
  ctx.strokeStyle = '#eaa62d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2 + random() * 0.08;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * radius * 1.28, cy + Math.sin(angle) * radius * 1.28);
    ctx.lineTo(cx + Math.cos(angle) * radius * 1.62, cy + Math.sin(angle) * radius * 1.62);
    ctx.stroke();
  }
  ctx.restore();
}

function paintCloud(ctx, random, cx, cy, size) {
  const puffs = [
    [-0.68, 0.12, 0.42],
    [0, 0, 0.58],
    [0.68, 0.12, 0.42],
    [-0.34, 0.2, 0.38],
    [0.34, 0.2, 0.38]
  ];
  for (const [dx, dy, radius] of puffs) {
    const px = cx + dx * size;
    const py = cy + dy * size;
    const pr = radius * size;
    paintCrayonShape(
      ctx,
      random,
      paintCirclePath(px, py, pr),
      '#f1f5f4',
      [px - pr, py - pr, pr * 2, pr * 2],
      '#8ba2ac',
      3
    );
  }
}

function paintHeart(ctx, random, cx, cy, size, colour = '#d94f43') {
  paintCrayonShape(
    ctx,
    random,
    paintHeartPath(cx, cy, size),
    colour,
    [cx - size * 1.25, cy - size, size * 2.5, size * 1.9],
    '#7d2c26',
    4
  );
}

function paintChild(ctx, random, cx, footY, height, colour, options = {}) {
  const headRadius = height * 0.14;
  const headY = footY - height + headRadius;
  const shoulderY = headY + headRadius * 1.6;
  const hipY = footY - height * 0.44;
  const skin = options.skin || '#f1c9a5';

  paintCrayonShape(
    ctx,
    random,
    paintCirclePath(cx, headY, headRadius),
    skin,
    [cx - headRadius, headY - headRadius, headRadius * 2, headRadius * 2],
    PAINT_INK,
    3
  );

  if (options.hair) {
    const hairPath = (context) => {
      context.arc(cx, headY - headRadius * 0.1, headRadius * 1.02, Math.PI, 0);
      context.closePath();
    };
    paintCrayonFill(
      ctx,
      random,
      hairPath,
      options.hair,
      [cx - headRadius * 1.1, headY - headRadius * 1.2, headRadius * 2.2, headRadius * 1.3]
    );
  }

  paintCrayonLine(ctx, random, [[cx, headY + headRadius], [cx, hipY]], colour, 5);
  const spread = options.arms === 'out' ? height * 0.3 : height * 0.2;
  const drop = options.arms === 'out' ? height * 0.02 : height * 0.18;
  paintCrayonLine(ctx, random, [[cx, shoulderY], [cx - spread, shoulderY + drop]], colour, 4);
  paintCrayonLine(ctx, random, [[cx, shoulderY], [cx + spread, shoulderY + drop]], colour, 4);
  paintCrayonLine(ctx, random, [[cx, hipY], [cx - height * 0.13, footY]], colour, 4);
  paintCrayonLine(ctx, random, [[cx, hipY], [cx + height * 0.13, footY]], colour, 4);
}

function paintFaces(ctx, random, width, height) {
  const skins = ['#f4cfa6', '#e0a875', '#c98a55', '#9c6540', '#f7ddc0', '#d99a63'];
  const hairs = ['#2d2320', '#5b3a26', '#a8652c', '#d8b047', '#1d1d1d', '#7d4a2b', '#c96a4a'];
  const columns = 5;
  const rows = 3;
  const cellWidth = width / columns;
  const cellHeight = height / rows;

  for (let index = 0; index < columns * rows; index += 1) {
    const cx = cellWidth * (index % columns + 0.5);
    const cy = cellHeight * (Math.floor(index / columns) + 0.5);
    const radius = Math.min(cellWidth, cellHeight) * 0.27;
    const skin = skins[index % skins.length];

    paintCrayonShape(
      ctx,
      random,
      paintCirclePath(cx, cy, radius),
      skin,
      [cx - radius, cy - radius, radius * 2, radius * 2],
      '#3a3028',
      5
    );

    const hairPath = (context) => {
      context.arc(cx, cy - radius * 0.06, radius * 1.05, Math.PI, 0);
      context.closePath();
    };
    paintCrayonFill(
      ctx,
      random,
      hairPath,
      hairs[(index * 3) % hairs.length],
      [cx - radius * 1.1, cy - radius * 1.1, radius * 2.2, radius * 1.2]
    );
    paintCrayonOutline(ctx, random, hairPath, '#3a3028', 3);

    ctx.save();
    ctx.fillStyle = '#2f2823';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * radius * 0.36, cy + radius * 0.1, radius * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#2f2823';
    ctx.lineWidth = radius * 0.11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + radius * 0.16, radius * 0.46, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.restore();
  }
}

function paintName(ctx, random, width, height) {
  const names = ['NOOR', 'SEM', 'AYA', 'LIAM', 'FATIMA', 'JUN'];
  const colours = ['#d94f43', '#2f7fb8', '#e0a12c', '#3f9a63', '#8a57a8', '#d96b2f'];
  const columns = 2;
  const rows = 3;
  const cellWidth = width / columns;
  const cellHeight = height / rows;

  names.forEach((name, index) => {
    const cx = cellWidth * (index % columns + 0.5);
    const cy = cellHeight * (Math.floor(index / columns) + 0.52);
    const size = Math.min(cellWidth * 0.62, cellHeight * 0.46);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((random() - 0.5) * 0.16);
    ctx.font = `700 ${Math.round(size)}px ${PAINT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.strokeStyle = '#3a3028';
    ctx.strokeText(name, 0, 0);
    ctx.fillStyle = colours[index];
    ctx.globalAlpha = 0.92;
    ctx.fillText(name, 0, 0);
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = colours[index];
    for (let fleck = 0; fleck < 70; fleck += 1) {
      ctx.fillRect(
        (random() - 0.5) * name.length * size * 0.55,
        (random() - 0.5) * size * 0.7,
        2,
        2
      );
    }
    ctx.restore();
  });
}

function paintBubble(ctx, random, x, y, width, height, colour, text) {
  const radius = Math.min(width, height) * 0.28;
  const path = (context) => {
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + width * 0.42, y + height);
    context.lineTo(x + width * 0.32, y + height + height * 0.22);
    context.lineTo(x + width * 0.3, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  };

  paintCrayonShape(
    ctx,
    random,
    path,
    colour,
    [x, y, width, height * 1.25],
    '#3a3028',
    4
  );

  ctx.save();
  ctx.fillStyle = '#2f2a24';
  ctx.font = `700 ${Math.round(Math.min(height * 0.34, 58))}px ${PAINT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + height / 2, width * 0.82);
  ctx.restore();
}

function paintVoice(ctx, random, width, height) {
  const bubbles = [
    ['ik denk…', '#f3b33d', 40, 70, 520, 210],
    ['luister!', '#6fb0d9', 800, 60, 470, 210],
    ['mijn idee', '#e58a6a', 110, 400, 520, 210],
    ['waarom?', '#8bbf72', 820, 380, 470, 230],
    ['ik wil ook!', '#b78ac9', 400, 730, 620, 210]
  ];

  for (const [text, colour, x, y, bubbleWidth, bubbleHeight] of bubbles) {
    paintBubble(ctx, random, x, y, bubbleWidth, bubbleHeight, colour, text);
  }
}

function paintSchool(ctx, random, width, height) {
  const groundY = height * 0.78;

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, groundY, width, height - groundY),
    '#8fc36a',
    [0, groundY, width, height - groundY],
    '#5f8a45',
    4
  );

  const pathPoints = [
    [640, height],
    [780, height],
    [820, 830],
    [770, 740],
    [790, 720],
    [890, 720],
    [940, 810],
    [1010, height]
  ];
  paintCrayonFill(
    ctx,
    random,
    paintPolygonPath(pathPoints),
    '#e6cf9c',
    [620, 700, 420, height - 700]
  );
  paintCrayonOutline(ctx, random, paintPolygonPath(pathPoints), '#9c7b45', 3);

  paintSun(ctx, random, 1310, 165, 82);

  const buildingX = 440;
  const buildingY = 360;
  const buildingWidth = 720;
  const buildingHeight = 400;
  paintCrayonShape(
    ctx,
    random,
    paintRectPath(buildingX, buildingY, buildingWidth, buildingHeight),
    '#e3a15c',
    [buildingX, buildingY, buildingWidth, buildingHeight],
    '#8b4f2e',
    5
  );

  const roof = [
    [buildingX - 45, buildingY + 8],
    [buildingX + buildingWidth / 2, buildingY - 175],
    [buildingX + buildingWidth + 45, buildingY + 8]
  ];
  paintCrayonShape(
    ctx,
    random,
    paintPolygonPath(roof),
    '#c25a44',
    [buildingX - 50, buildingY - 180, buildingWidth + 100, 195],
    '#743024',
    5
  );

  const windows = [
    [520, 430], [690, 430], [870, 430], [1030, 430],
    [520, 590], [1030, 590]
  ];
  for (const [x, y] of windows) {
    paintCrayonShape(
      ctx,
      random,
      paintRectPath(x, y, 110, 105),
      '#9fd0e6',
      [x, y, 110, 105],
      '#3f6d80',
      4
    );
    paintCrayonLine(ctx, random, [[x + 55, y], [x + 55, y + 105]], '#3f6d80', 3);
    paintCrayonLine(ctx, random, [[x, y + 52], [x + 110, y + 52]], '#3f6d80', 3);
  }

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(775, 600, 115, 160),
    '#7c4a2a',
    [775, 600, 115, 160],
    '#452716',
    4
  );
  ctx.save();
  ctx.fillStyle = '#e8c36a';
  ctx.beginPath();
  ctx.arc(866, 682, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  paintCrayonLine(ctx, random, [[880, buildingY - 168], [880, 110]], '#5a4630', 6);
  paintCrayonShape(
    ctx,
    random,
    paintPolygonPath([[884, 112], [1035, 150], [884, 192]]),
    '#d94f43',
    [880, 105, 160, 95],
    '#7d2c26',
    3
  );

  const books = [
    [1120, 760, 170, 34, '#d94f43'],
    [1135, 726, 140, 32, '#2f7fb8'],
    [1150, 694, 110, 30, '#e0a12c']
  ];
  for (const [x, y, bookWidth, bookHeight, colour] of books) {
    paintCrayonShape(
      ctx,
      random,
      paintRectPath(x, y, bookWidth, bookHeight),
      colour,
      [x, y, bookWidth, bookHeight],
      '#3a3028',
      3
    );
  }
}

function paintKite(ctx, random, width, height) {
  paintCrayonFill(
    ctx,
    random,
    paintRectPath(0, 0, width, height),
    '#a9d3ee',
    [0, 0, width, height]
  );

  paintSun(ctx, random, 1210, 170, 88);
  paintCloud(ctx, random, 300, 190, 75);
  paintCloud(ctx, random, 760, 120, 58);

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, height * 0.82, width, height * 0.18),
    '#8fc36a',
    [0, height * 0.82, width, height * 0.18],
    '#5f8a45',
    4
  );

  const kiteCentre = [1000, 360];
  const kiteSize = 170;
  const kite = [
    [kiteCentre[0], kiteCentre[1] - kiteSize],
    [kiteCentre[0] + kiteSize * 0.75, kiteCentre[1]],
    [kiteCentre[0], kiteCentre[1] + kiteSize],
    [kiteCentre[0] - kiteSize * 0.75, kiteCentre[1]]
  ];
  paintCrayonShape(
    ctx,
    random,
    paintPolygonPath(kite),
    '#e0564a',
    [kiteCentre[0] - kiteSize, kiteCentre[1] - kiteSize, kiteSize * 2, kiteSize * 2],
    '#7d2c26',
    5
  );
  paintCrayonLine(ctx, random, [kite[0], kite[2]], '#6b4630', 5);
  paintCrayonLine(ctx, random, [kite[1], kite[3]], '#6b4630', 5);

  const tail = [
    [kiteCentre[0], kiteCentre[1] + kiteSize],
    [kiteCentre[0] - 40, kiteCentre[1] + kiteSize + 60],
    [kiteCentre[0] + 25, kiteCentre[1] + kiteSize + 120],
    [kiteCentre[0] - 55, kiteCentre[1] + kiteSize + 185],
    [kiteCentre[0] + 5, kiteCentre[1] + kiteSize + 245]
  ];
  paintCrayonLine(ctx, random, tail, '#6b4630', 4);
  for (let index = 1; index < tail.length; index += 1) {
    const [x, y] = tail[index];
    paintCrayonShape(
      ctx,
      random,
      paintPolygonPath([[x - 20, y - 6], [x + 20, y - 6], [x, y + 16]]),
      index % 2 === 0 ? '#f3b33d' : '#6fb0d9',
      [x - 22, y - 8, 44, 26],
      '#3a3028',
      2
    );
  }

  const footY = height * 0.9;
  paintChild(ctx, random, 330, footY, 285, '#2f7fb8', { hair: '#3a2a20' });
  paintCrayonLine(
    ctx,
    random,
    [[330 + 285 * 0.2, footY - 285 * 0.66], [kiteCentre[0] - kiteSize * 0.4, kiteCentre[1] + kiteSize * 0.7]],
    '#6b4630',
    3
  );
}

function paintHome(ctx, random, width, height) {
  paintCrayonFill(
    ctx,
    random,
    paintRectPath(0, 0, width, height),
    '#2c3d69',
    [0, 0, width, height],
    '#2c3d69',
    0
  );

  for (let index = 0; index < 42; index += 1) {
    const x = 40 + random() * (width - 80);
    const y = 40 + random() * height * 0.55;
    paintCrayonShape(
      ctx,
      random,
      paintStarPath(x, y, 8 + random() * 12),
      '#f5e6a8',
      [x - 24, y - 24, 48, 48],
      '#f5e6a8',
      1
    );
  }

  paintCrayonShape(
    ctx,
    random,
    paintCrescentPath(1240, 170, 92, 58),
    '#f5e6a8',
    [1130, 60, 230, 220],
    '#a58e4c',
    3
  );

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, height * 0.83, width, height * 0.17),
    '#3f6b4a',
    [0, height * 0.83, width, height * 0.17],
    '#25422e',
    4
  );

  const houseX = 470;
  const houseY = 470;
  const houseWidth = 600;
  const houseHeight = 380;
  paintCrayonShape(
    ctx,
    random,
    paintRectPath(houseX, houseY, houseWidth, houseHeight),
    '#d9a15c',
    [houseX, houseY, houseWidth, houseHeight],
    '#7c4a2a',
    5
  );

  const roof = [
    [houseX - 50, houseY + 10],
    [houseX + houseWidth / 2, houseY - 170],
    [houseX + houseWidth + 50, houseY + 10]
  ];
  paintCrayonShape(
    ctx,
    random,
    paintPolygonPath(roof),
    '#a34b3c',
    [houseX - 55, houseY - 175, houseWidth + 110, 195],
    '#5c2a21',
    5
  );

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(890, 300, 66, 170),
    '#9a5a3a',
    [890, 300, 66, 170],
    '#5c2a21',
    4
  );
  for (let index = 0; index < 4; index += 1) {
    const x = 920 + index * 26 + random() * 10;
    const y = 270 - index * 48;
    paintCrayonFill(
      ctx,
      random,
      paintCirclePath(x, y, 18 + index * 5),
      '#c8cfd8',
      [x - 24, y - 24, 48, 48]
    );
  }

  const windows = [[545, 545], [850, 545], [545, 690], [850, 690]];
  for (const [x, y] of windows) {
    paintCrayonShape(
      ctx,
      random,
      paintRectPath(x, y, 115, 95),
      '#f6d06a',
      [x, y, 115, 95],
      '#8a5b22',
      4
    );
    paintCrayonLine(ctx, random, [[x + 57, y], [x + 57, y + 95]], '#8a5b22', 3);
    paintCrayonLine(ctx, random, [[x, y + 47], [x + 115, y + 47]], '#8a5b22', 3);
  }

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(725, 690, 100, 160),
    '#7c4a2a',
    [725, 690, 100, 160],
    '#452716',
    4
  );

  const hearts = [[230, 350, 44], [1310, 590, 38], [1080, 810, 34], [200, 720, 30]];
  for (const [x, y, size] of hearts) {
    paintHeart(ctx, random, x, y, size);
  }
}

function paintTree(ctx, random, width, height) {
  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, height * 0.8, width, height * 0.2),
    '#8fc36a',
    [0, height * 0.8, width, height * 0.2],
    '#5f8a45',
    4
  );

  paintSun(ctx, random, 1280, 170, 86);

  paintCrayonShape(
    ctx,
    random,
    paintRectPath(730, 460, 100, 360),
    '#8a5a34',
    [730, 460, 100, 360],
    '#4f2f1a',
    5
  );
  paintCrayonLine(ctx, random, [[770, 540], [640, 450]], '#8a5a34', 18);
  paintCrayonLine(ctx, random, [[790, 560], [920, 460]], '#8a5a34', 18);

  const canopy = [
    [780, 340, 210],
    [620, 390, 145],
    [950, 380, 155],
    [690, 250, 135],
    [890, 255, 130]
  ];
  for (const [cx, cy, radius] of canopy) {
    paintCrayonShape(
      ctx,
      random,
      paintCirclePath(cx, cy, radius),
      '#5f9e4a',
      [cx - radius, cy - radius, radius * 2, radius * 2],
      '#356b2c',
      5
    );
  }

  for (let index = 0; index < 16; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = random() * 250;
    const x = 780 + Math.cos(angle) * distance;
    const y = 330 + Math.sin(angle) * distance * 0.75;
    paintCrayonShape(
      ctx,
      random,
      paintCirclePath(x, y, 22 + random() * 8),
      '#d94f43',
      [x - 30, y - 30, 60, 60],
      '#7d2c26',
      3
    );
  }
}

function paintHandprint(ctx, random, cx, cy, size, angle, colour) {
  const path = (context) => {
    context.save();
    context.translate(cx, cy);
    context.rotate(angle);
    context.ellipse(0, size * 0.22, size * 0.4, size * 0.46, 0, 0, Math.PI * 2);
    const fingers = [-0.26, -0.09, 0.08, 0.25];
    fingers.forEach((offset, index) => {
      context.ellipse(
        offset * size,
        -size * (0.32 - Math.abs(offset) * 0.25),
        size * 0.085,
        size * (0.21 - index * 0.012),
        0,
        0,
        Math.PI * 2
      );
    });
    context.ellipse(-size * 0.46, size * 0.14, size * 0.1, size * 0.19, -0.7, 0, Math.PI * 2);
    context.restore();
  };

  paintCrayonShape(
    ctx,
    random,
    path,
    colour,
    [cx - size, cy - size, size * 2, size * 2],
    '#3a3028',
    3
  );
}

function paintHands(ctx, random, width, height) {
  const colours = ['#e0564a', '#2f7fb8', '#e0a12c', '#3f9a63', '#8a57a8', '#d96b2f'];
  const centreX = width / 2;
  const centreY = height / 2;
  const unit = Math.min(width, height);
  const ringY = unit * 0.32;
  const ringX = ringY * 1.4;

  paintHeart(ctx, random, centreX, centreY, unit * 0.24, '#d94f43');

  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + (index / 10) * Math.PI * 2;
    const x = centreX + Math.cos(angle) * ringX;
    const y = centreY + Math.sin(angle) * ringY;
    paintHandprint(
      ctx,
      random,
      x,
      y,
      unit * 0.136,
      angle - Math.PI / 2,
      colours[index % colours.length]
    );
  }
}

function paintChain(ctx, random, width, height) {
  paintSun(ctx, random, 1290, 150, 78);

  const groundY = height * 0.88;
  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, height * 0.8, width, height * 0.2),
    '#8fc36a',
    [0, height * 0.8, width, height * 0.2],
    '#5f8a45',
    4
  );

  const stringPoints = [[20, 120], [width * 0.25, 170], [width * 0.5, 190], [width * 0.75, 170], [width - 20, 120]];
  paintCrayonLine(ctx, random, stringPoints, '#6b4630', 3);
  const flagColours = ['#d94f43', '#e0a12c', '#2f7fb8', '#3f9a63', '#8a57a8'];
  for (let index = 0; index < 11; index += 1) {
    const x = 80 + index * ((width - 160) / 10);
    const sag = 150 + Math.sin((index / 10) * Math.PI) * 42;
    paintCrayonShape(
      ctx,
      random,
      paintPolygonPath([[x - 34, sag], [x + 34, sag], [x, sag + 78]]),
      flagColours[index % flagColours.length],
      [x - 36, sag, 72, 80],
      '#3a3028',
      2
    );
  }

  const heightOfChild = height * 0.33;
  const spacing = heightOfChild * 0.58;
  const startX = width / 2 - spacing * 2.5;
  const skins = ['#f4cfa6', '#e0a875', '#c98a55', '#9c6540', '#f7ddc0', '#d99a63'];
  const clothes = ['#d94f43', '#2f7fb8', '#e0a12c', '#3f9a63', '#8a57a8', '#d96b2f'];

  for (let index = 0; index < 6; index += 1) {
    paintChild(
      ctx,
      random,
      startX + spacing * index,
      groundY,
      heightOfChild,
      clothes[index],
      { arms: 'out', skin: skins[index], hair: index % 2 === 0 ? '#3a2a20' : '#8a5a34' }
    );
  }
}

function paintGrowth(ctx, random, width, height) {
  paintSun(ctx, random, 1300, 160, 84);

  const groundY = height * 0.79;
  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, groundY, width, height - groundY),
    '#9c7444',
    [0, groundY, width, height - groundY],
    '#5f4426',
    4
  );
  paintCrayonShape(
    ctx,
    random,
    paintRectPath(0, groundY, width, 34),
    '#6aa64f',
    [0, groundY, width, 34],
    '#3f6b2c',
    3
  );

  const stages = [0.16, 0.38, 0.6, 0.82];
  const centres = stages.map((fraction) => width * fraction);
  const baseY = groundY + 8;
  const rise = 1.8;

  // Stage one: a seed half buried in the soil.
  paintCrayonShape(
    ctx,
    random,
    (context) => {
      context.ellipse(centres[0], baseY - 14, 30, 20, 0.2, 0, Math.PI * 2);
    },
    '#8c5a2e',
    [centres[0] - 34, baseY - 38, 68, 48],
    '#4f2f1a',
    3
  );

  // Stage two: a sprout with two seed leaves.
  paintCrayonLine(ctx, random, [[centres[1], baseY], [centres[1], baseY - 62 * rise]], '#4f8f3a', 8);
  for (const side of [-1, 1]) {
    paintCrayonShape(
      ctx,
      random,
      (context) => {
        context.ellipse(centres[1] + side * 34, baseY - 66 * rise, 38, 18, side * 0.5, 0, Math.PI * 2);
      },
      '#6aa64f',
      [centres[1] + side * 34 - 40, baseY - 88 * rise, 80, 44],
      '#3f6b2c',
      3
    );
  }

  // Stage three: a small plant with three leaves.
  paintCrayonLine(ctx, random, [[centres[2], baseY], [centres[2], baseY - 128 * rise]], '#4f8f3a', 9);
  const leaves = [[-0.55, -78 * rise], [0.55, -98 * rise], [-0.45, -122 * rise]];
  for (const [side, offset] of leaves) {
    paintCrayonShape(
      ctx,
      random,
      (context) => {
        context.ellipse(centres[2] + side * 38, baseY + offset, 48, 21, side * 0.55, 0, Math.PI * 2);
      },
      '#6aa64f',
      [centres[2] + side * 38 - 50, baseY + offset - 26, 100, 52],
      '#3f6b2c',
      3
    );
  }

  // Stage four: a flower with petals and a warm centre.
  paintCrayonLine(ctx, random, [[centres[3], baseY], [centres[3], baseY - 200 * rise]], '#4f8f3a', 10);
  for (const [side, offset] of [[-0.6, -90 * rise], [0.6, -120 * rise]]) {
    paintCrayonShape(
      ctx,
      random,
      (context) => {
        context.ellipse(centres[3] + side * 44, baseY + offset, 56, 24, side * 0.55, 0, Math.PI * 2);
      },
      '#6aa64f',
      [centres[3] + side * 44 - 58, baseY + offset - 28, 116, 56],
      '#3f6b2c',
      3
    );
  }
  const flowerY = baseY - 215 * rise;
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * Math.PI * 2;
    const x = centres[3] + Math.cos(angle) * 52;
    const y = flowerY + Math.sin(angle) * 52;
    paintCrayonShape(
      ctx,
      random,
      paintCirclePath(x, y, 30),
      '#e06a8a',
      [x - 32, y - 32, 64, 64],
      '#8a3a52',
      3
    );
  }
  paintCrayonShape(
    ctx,
    random,
    paintCirclePath(centres[3], flowerY, 36),
    '#f3b33d',
    [centres[3] - 38, flowerY - 38, 76, 76],
    '#8a5b22',
    3
  );

  // A few grass tufts on the ground strip.
  for (const fraction of [0.06, 0.27, 0.49, 0.71, 0.93]) {
    const x = width * fraction + (random() - 0.5) * 30;
    for (const lean of [-22, 0, 22]) {
      paintCrayonLine(
        ctx,
        random,
        [[x, groundY + 24], [x + lean * 0.5, groundY - 10], [x + lean, groundY - 36 - random() * 14]],
        '#4f8f3a',
        6
      );
    }
  }
}

const paintingPainters = {
  faces: paintFaces,
  name: paintName,
  voice: paintVoice,
  school: paintSchool,
  kite: paintKite,
  home: paintHome,
  tree: paintTree,
  hands: paintHands,
  chain: paintChain,
  growth: paintGrowth
};

export function drawPainting(canvas, art) {
  const width = 1536;
  const ratio = art && art.w > 0 && art.h > 0 ? art.h / art.w : 0.75;
  const height = Math.max(1, Math.round(width * ratio));
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  const random = paintMulberry32(paintHash32(art && art.id ? art.id : 'kunstwerk'));

  // Compose on a 1536 x 1024 field, then fill the artwork's aspect ratio.
  ctx.save();
  ctx.scale(1, height / 1024);
  paintPaper(ctx, width, 1024, random);

  const painter = paintingPainters[art && art.style] || paintFaces;
  painter(ctx, random, width, 1024);
  ctx.restore();
}

function paintWrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function drawLabel(canvas, art) {
  const width = 512;
  const height = 320;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  const random = paintMulberry32(paintHash32(`${art && art.id ? art.id : 'werk'}-label`));

  ctx.fillStyle = '#1c3b2f';
  ctx.fillRect(0, 0, width, height);

  for (let index = 0; index < 1400; index += 1) {
    const alpha = 0.01 + random() * 0.035;
    ctx.fillStyle = random() < 0.5
      ? `rgba(255, 255, 255, ${alpha})`
      : `rgba(0, 0, 0, ${alpha})`;
    ctx.fillRect(random() * width, random() * height, 1 + random() * 2, 1);
  }

  ctx.strokeStyle = '#b9a15c';
  ctx.lineWidth = 2;
  ctx.strokeRect(14.5, 14.5, width - 29, height - 29);

  const padding = 34;
  const maxWidth = width - padding * 2;
  const cream = '#f1ead6';
  let y = 64;

  ctx.fillStyle = cream;
  ctx.font = `700 36px ${PAINT_DISPLAY}`;
  const titleLines = paintWrapLines(ctx, art.title || '', maxWidth).slice(0, 2);
  for (const line of titleLines) {
    ctx.fillText(line, padding, y);
    y += 40;
  }

  ctx.font = `700 20px ${PAINT_BODY}`;
  ctx.fillStyle = '#cfd9b9';
  ctx.fillText(`Artikel ${art.article} · ${art.articleName || ''}`, padding, y + 4, maxWidth);
  y += 38;

  ctx.font = `400 18px ${PAINT_BODY}`;
  ctx.fillStyle = cream;
  const bodyLines = paintWrapLines(ctx, art.text || '', maxWidth).slice(0, 4);
  for (const line of bodyLines) {
    ctx.fillText(line, padding, y);
    y += 23;
  }

  ctx.font = `italic 400 14px ${PAINT_BODY}`;
  ctx.fillStyle = '#bfcaae';
  ctx.fillText(
    'Voorbeeldwerk · vervang door werk van een leerling',
    padding,
    height - 28,
    maxWidth
  );
}

export function drawWallText(canvas, wallText) {
  const width = 1280;
  const ratio = wallText && wallText.w > 0 && wallText.h > 0
    ? wallText.h / wallText.w
    : 0.5;
  const height = Math.max(320, Math.round(width * ratio));
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  const random = paintMulberry32(paintHash32(`${wallText && wallText.id ? wallText.id : 'wandtekst'}-wall`));

  ctx.fillStyle = '#1c3b2f';
  ctx.fillRect(0, 0, width, height);

  for (let index = 0; index < 1800; index += 1) {
    const alpha = 0.01 + random() * 0.03;
    ctx.fillStyle = random() < 0.5
      ? `rgba(255, 255, 255, ${alpha})`
      : `rgba(0, 0, 0, ${alpha})`;
    ctx.fillRect(random() * width, random() * height, 1 + random() * 2, 1);
  }

  ctx.strokeStyle = '#c3a95c';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, width - 40, height - 40);
  ctx.strokeStyle = '#8f7a3f';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, width - 68, height - 68);

  const lines = Array.isArray(wallText && wallText.lines) ? wallText.lines : [];
  const first = lines[0] || '';
  const rest = lines.slice(1);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2ecd9';
  ctx.font = `700 ${height > 560 ? 92 : 72}px ${PAINT_DISPLAY}`;
  ctx.fillText(first, 72, height * 0.3, width - 144);

  ctx.font = `400 ${Math.round(Math.max(28, height * 0.062))}px ${PAINT_BODY}`;
  ctx.fillStyle = '#dfe4cd';
  const lineHeight = Math.max(40, height * 0.085);
  let y = height * 0.55;
  for (const line of rest) {
    for (const part of paintWrapLines(ctx, line, width - 160)) {
      ctx.fillText(part, 72, y, width - 144);
      y += lineHeight;
    }
  }
}

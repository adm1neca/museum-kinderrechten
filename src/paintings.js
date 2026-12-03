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
  const ctx = canvas.getContext('2d');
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
  const colour = colourCanvas.getContext('2d');
  const rough = roughCanvas.getContext('2d');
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
  const colour = colourCanvas.getContext('2d');
  const rough = roughCanvas.getContext('2d');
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
  const colour = colourCanvas.getContext('2d');
  const rough = roughCanvas.getContext('2d');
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
  const colour = colourCanvas.getContext('2d');
  const rough = roughCanvas.getContext('2d');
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

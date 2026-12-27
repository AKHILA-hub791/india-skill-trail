import * as THREE from "three";

/**
 * Small procedural textures for the 3D kitchen — drawn on a canvas at load time,
 * so no image files are needed and the scene still looks like real materials.
 */

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTexture(
  size: number,
  draw: (context: CanvasRenderingContext2D, size: number) => void,
  colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) draw(context, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

/** Warm wood for the counter top. */
export function woodTexture(): THREE.CanvasTexture {
  return makeTexture(512, (context, size) => {
    const random = seededRandom(7);
    context.fillStyle = "#8f5c38";
    context.fillRect(0, 0, size, size);

    for (let index = 0; index < 110; index += 1) {
      const y = random() * size;
      context.strokeStyle = `rgba(86, 52, 28, ${0.06 + random() * 0.16})`;
      context.lineWidth = 0.8 + random() * 2.2;
      context.beginPath();
      context.moveTo(0, y);
      for (let x = 0; x <= size; x += 24) {
        context.lineTo(x, y + Math.sin((x + index * 41) / 55) * 4 + (random() - 0.5) * 3);
      }
      context.stroke();
    }

    for (let index = 0; index < 5; index += 1) {
      const x = random() * size;
      const y = random() * size;
      const gradient = context.createRadialGradient(x, y, 2, x, y, 26);
      gradient.addColorStop(0, "rgba(70, 40, 20, 0.45)");
      gradient.addColorStop(1, "rgba(70, 40, 20, 0)");
      context.fillStyle = gradient;
      context.fillRect(x - 30, y - 30, 60, 60);
    }
  });
}

/** Glazed kitchen tiles for the wall behind the counter. */
export function tileTexture(): THREE.CanvasTexture {
  return makeTexture(512, (context, size) => {
    const random = seededRandom(11);
    context.fillStyle = "#f0eadf";
    context.fillRect(0, 0, size, size);

    const tile = size / 4;
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const shade = 236 + Math.floor(random() * 12);
        context.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 12})`;
        context.fillRect(column * tile + 3, row * tile + 3, tile - 6, tile - 6);
      }
    }

    context.strokeStyle = "#cfc6b6";
    context.lineWidth = 5;
    for (let index = 0; index <= 4; index += 1) {
      context.beginPath();
      context.moveTo(index * tile, 0);
      context.lineTo(index * tile, size);
      context.stroke();
      context.beginPath();
      context.moveTo(0, index * tile);
      context.lineTo(size, index * tile);
      context.stroke();
    }
  });
}

/** A speckled grain: powder, seeds, sugar — any dry ingredient. */
export function grainTexture(base: string, fleck: string): THREE.CanvasTexture {
  return makeTexture(256, (context, size) => {
    const random = seededRandom(23);
    context.fillStyle = base;
    context.fillRect(0, 0, size, size);

    for (let index = 0; index < 2600; index += 1) {
      context.fillStyle = fleck;
      context.globalAlpha = 0.15 + random() * 0.45;
      const radius = 0.6 + random() * 1.8;
      context.beginPath();
      context.arc(random() * size, random() * size, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  });
}

/** Raw lamb: dark red with pale marbling. */
export function meatTexture(): THREE.CanvasTexture {
  return makeTexture(512, (context, size) => {
    const random = seededRandom(31);
    context.fillStyle = "#7d3626";
    context.fillRect(0, 0, size, size);

    for (let index = 0; index < 18; index += 1) {
      const x = random() * size;
      const y = random() * size;
      const radius = 30 + random() * 60;
      const gradient = context.createRadialGradient(x, y, 4, x, y, radius);
      gradient.addColorStop(0, "rgba(72, 24, 14, 0.45)");
      gradient.addColorStop(1, "rgba(72, 24, 14, 0)");
      context.fillStyle = gradient;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    for (let index = 0; index < 46; index += 1) {
      const y = random() * size;
      context.strokeStyle = `rgba(233, 190, 160, ${0.12 + random() * 0.22})`;
      context.lineWidth = 2 + random() * 6;
      context.beginPath();
      context.moveTo(0, y);
      for (let x = 0; x <= size; x += 32) {
        context.lineTo(x, y + Math.sin((x + index * 29) / 70) * 14);
      }
      context.stroke();
    }

    for (let index = 0; index < 240; index += 1) {
      context.fillStyle = "rgba(245, 215, 190, 0.35)";
      context.beginPath();
      context.arc(random() * size, random() * size, 1 + random() * 2, 0, Math.PI * 2);
      context.fill();
    }
  });
}

/** Brushed steel: a roughness map (greyscale) for the pot and spoon. */
export function steelRoughnessTexture(): THREE.CanvasTexture {
  return makeTexture(
    256,
    (context, size) => {
      const random = seededRandom(41);
      context.fillStyle = "#9a9a9a";
      context.fillRect(0, 0, size, size);

      for (let index = 0; index < 180; index += 1) {
        const y = random() * size;
        const shade = 120 + Math.floor(random() * 80);
        context.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, 0.5)`;
        context.lineWidth = 0.5 + random() * 1.5;
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(size, y + (random() - 0.5) * 4);
        context.stroke();
      }
    },
    THREE.NoColorSpace,
  );
}

/** Woven cloth for a kitchen towel. */
export function clothTexture(): THREE.CanvasTexture {
  return makeTexture(256, (context, size) => {
    const random = seededRandom(53);
    context.fillStyle = "#f6efe2";
    context.fillRect(0, 0, size, size);

    context.strokeStyle = "rgba(180, 60, 45, 0.75)";
    context.lineWidth = 10;
    for (let index = 24; index < size; index += 72) {
      context.beginPath();
      context.moveTo(0, index);
      context.lineTo(size, index);
      context.stroke();
    }

    for (let index = 0; index < 900; index += 1) {
      context.fillStyle = `rgba(120, 100, 80, ${random() * 0.08})`;
      context.fillRect(random() * size, random() * size, 2, 2);
    }
  });
}

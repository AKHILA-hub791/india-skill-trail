import * as THREE from "three";

/**
 * Flat cartoon textures for the 3D kitchen: blue wall tiles and a yellow
 * checkered table top, drawn on a canvas so no image files are needed.
 */

function makeTexture(
  size: number,
  draw: (context: CanvasRenderingContext2D, size: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) draw(context, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

/** Blue wall tiles, like the kitchen in the reference art. */
export function tileTexture(): THREE.CanvasTexture {
  return makeTexture(512, (context, size) => {
    context.fillStyle = "#4f95dd";
    context.fillRect(0, 0, size, size);

    const tile = size / 4;
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        context.fillStyle = (row + column) % 2 === 0 ? "#63a8ec" : "#5a9fe6";
        context.fillRect(column * tile + 4, row * tile + 4, tile - 8, tile - 8);
        context.fillStyle = "rgba(255, 255, 255, 0.18)";
        context.fillRect(column * tile + 4, row * tile + 4, tile - 8, 8);
      }
    }
  });
}

/** A warm yellow checkered table top. */
export function counterTexture(): THREE.CanvasTexture {
  return makeTexture(512, (context, size) => {
    context.fillStyle = "#f6c453";
    context.fillRect(0, 0, size, size);

    const square = size / 4;
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        if ((row + column) % 2 === 0) continue;
        context.fillStyle = "#f0b53f";
        context.fillRect(column * square, row * square, square, square);
      }
    }

    context.strokeStyle = "rgba(206, 145, 32, 0.5)";
    context.lineWidth = 3;
    for (let index = 0; index <= 4; index += 1) {
      context.beginPath();
      context.moveTo(index * square, 0);
      context.lineTo(index * square, size);
      context.stroke();
      context.beginPath();
      context.moveTo(0, index * square);
      context.lineTo(size, index * square);
      context.stroke();
    }
  });
}

import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

function makeCanvas(size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is unavailable");
  }
  return { canvas, context };
}

export function createWrappingTexture() {
  const { canvas, context } = makeCanvas(512);
  context.fillStyle = "#1f6a45";
  context.fillRect(0, 0, 512, 512);

  context.strokeStyle = "rgba(212, 188, 125, 0.16)";
  context.lineWidth = 1.2;
  for (let i = -512; i < 1024; i += 28) {
    context.beginPath();
    context.moveTo(i, 0);
    context.lineTo(i + 512, 512);
    context.stroke();
  }

  context.fillStyle = "rgba(232, 213, 163, 0.14)";
  for (let y = 18; y < 512; y += 36) {
    for (let x = 18; x < 512; x += 36) {
      context.beginPath();
      context.arc(x, y, 1.6, 0, Math.PI * 2);
      context.fill();
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 4;
  return texture;
}

export function createRibbonTexture() {
  const { canvas, context } = makeCanvas(256);
  const gradient = context.createLinearGradient(0, 0, 256, 0);
  gradient.addColorStop(0, "#b8944a");
  gradient.addColorStop(0.45, "#f0ddb0");
  gradient.addColorStop(0.55, "#fff4d6");
  gradient.addColorStop(1, "#a07d38");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
}

export function createTagTexture(recipientName: string, senderShortName: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is unavailable");
  }

  context.fillStyle = "#f4ead7";
  context.fillRect(0, 0, 512, 320);
  context.strokeStyle = "#c4a15a";
  context.lineWidth = 10;
  context.strokeRect(16, 16, 480, 288);

  context.fillStyle = "#6d1f2b";
  context.font = "500 36px 'Cormorant Garamond', Georgia, serif";
  context.textAlign = "center";
  context.fillText("TO:", 256, 100);
  context.fillStyle = "#1c2a22";
  context.font = "600 42px 'Cormorant Garamond', Georgia, serif";
  context.fillText(recipientName, 256, 156);
  context.fillStyle = "#6d1f2b";
  context.font = "500 32px 'Cormorant Garamond', Georgia, serif";
  context.fillText(`FROM: ${senderShortName}`, 256, 230);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

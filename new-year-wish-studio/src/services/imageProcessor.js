import { segmentPerson } from "./personSegmenter";

const STYLE_BACKGROUNDS = {
  golden: ["#160b05", "#b87920", "#ffdf85"],
  midnight: ["#080b2b", "#342078", "#00a6c7"],
  rose: ["#350b29", "#d43e83", "#ffb4c9"],
  emerald: ["#041e19", "#087b59", "#d0c15c"],
};

const STYLE_ACCENTS = {
  golden: ["#ffdf85", "#ff9f1c", "#fff3c4"],
  midnight: ["#00e5ff", "#a78bfa", "#ff5ec4"],
  rose: ["#ff8fab", "#ffd166", "#c77dff"],
  emerald: ["#7dffb3", "#f9e76e", "#42d6c5"],
};

export const THEMES = {
  golden: {
    background: "/assets/themes/golden-ballroom.jpg",
    titleFont: "Georgia, 'Times New Roman', serif",
    titleTop: "#fff8dc",
    titleMid: "#f4c452",
    titleBot: "#b57416",
    titleColor: "#ffe9a8",
    glowColor: "#e8b64c",
    gradeTint: { warm: "#ffdca0", cool: "#3a2a1a" },
  },
  midnight: {
    background: "/assets/themes/fireworks-skyline.jpg",
    titleFont: "Georgia, 'Times New Roman', serif",
    titleTop: "#eef2ff",
    titleMid: "#93c5fd",
    titleBot: "#4338ca",
    titleColor: "#ffd868",
    glowColor: "#ffb300",
    gradeTint: { warm: "#ff9d42", cool: "#2b3a67" },
  },
  rose: {
    background: "/assets/themes/rose-confetti.jpg",
    titleFont: "Georgia, 'Times New Roman', serif",
    titleTop: "#fff1f5",
    titleMid: "#fb7185",
    titleBot: "#be123c",
    titleColor: "#ffe3ec",
    glowColor: "#ff6f9c",
    gradeTint: { warm: "#ffb4c9", cool: "#350b29" },
  },
  emerald: {
    background: "/assets/themes/neon-midnight.jpg",
    titleFont: "Georgia, 'Times New Roman', serif",
    titleTop: "#ecfdf5",
    titleMid: "#34d399",
    titleBot: "#047857",
    titleColor: "#eaffef",
    glowColor: "#3ddc97",
    gradeTint: { warm: "#d0c15c", cool: "#041e19" },
  },
};

export const FONT_OPTIONS = {
  classic: {
    label: "Classic Serif",
    titleFont: "Georgia, 'Times New Roman', serif",
    subtitleFont: "Georgia, serif",
    titleSizeRatio: 0.135,
  },
  script: {
    label: "Elegant Script",
    titleFont: "'Great Vibes', cursive",
    subtitleFont: "Georgia, serif",
    titleSizeRatio: 0.145,
  },
  playful: {
    label: "Modern Bold",
    titleFont: "'Poppins', 'Segoe UI', sans-serif",
    subtitleFont: "'Poppins', 'Segoe UI', sans-serif",
    titleSizeRatio: 0.125,
  },
  luxury: {
    label: "Royal Display",
    titleFont: "'Playfair Display', Georgia, serif",
    subtitleFont: "'Playfair Display', Georgia, serif",
    titleSizeRatio: 0.13,
  },
};

export const WISH_OPTIONS = {
  classic: {
    label: "Happy New Year",
    year: "2027",
    message: "HAPPY NEW YEAR",
  },
  prosperity: {
    label: "Joy & Prosperity",
    year: "2027",
    message: "WISHING YOU JOY & PROSPERITY",
  },
  cheers: {
    label: "Cheers to New Beginnings",
    year: "2027",
    message: "CHEERS TO NEW BEGINNINGS",
  },
  sparkle: {
    label: "Make It Sparkle",
    year: "2027",
    message: "MAY YOUR YEAR SHINE BRIGHT",
  },
  custom: {
    label: "Custom Wish",
    year: "2027",
    message: "",
  },
};

const FORMAT_RATIOS = {
  status: 9 / 16,
  portrait: 4 / 5,
  square: 1,
};

const MAX_LONG_SIDE = 1600;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to load the uploaded image."));
    };

    image.src = url;
  });
}

function tryLoadThemeBackground(path) {
  if (!path) return Promise.resolve(null);

  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = path;
  });
}

function getTargetSize(format) {
  const ratio = FORMAT_RATIOS[format] || FORMAT_RATIOS.portrait;

  if (ratio <= 1) {
    const height = MAX_LONG_SIDE;
    const width = Math.round(height * ratio);
    return { width, height };
  }

  const width = MAX_LONG_SIDE;
  const height = Math.round(width / ratio);
  return { width, height };
}

function findSubjectBounds(segmentation) {
  const { width, height, data } = segmentation;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[y * width + x] > 0.5) {
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!found) {
    return { x: 0, y: 0, width, height };
  }

  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function computeCropRect({
  imageWidth,
  imageHeight,
  subjectBounds,
  maskWidth,
  maskHeight,
  targetWidth,
  targetHeight,
}) {
  const targetRatio = targetWidth / targetHeight;

  const scaleX = imageWidth / maskWidth;
  const scaleY = imageHeight / maskHeight;

  const subjX = subjectBounds.x * scaleX;
  const subjY = subjectBounds.y * scaleY;
  const subjW = subjectBounds.width * scaleX;
  const subjH = subjectBounds.height * scaleY;

  const paddedW = subjW * 1.7;
  const paddedH = subjH * 1.6;

  let cropW = paddedW;
  let cropH = paddedW / targetRatio;

  if (cropH < paddedH) {
    cropH = paddedH;
    cropW = cropH * targetRatio;
  }

  const centerX = subjX + subjW / 2;
  const topBias = subjY - subjH * 0.35;

  let cropX = centerX - cropW / 2;
  let cropY = topBias - cropH * 0.12;

  cropW = Math.min(cropW, imageWidth);
  cropH = Math.min(cropH, imageHeight);
  cropX = Math.max(0, Math.min(cropX, imageWidth - cropW));
  cropY = Math.max(0, Math.min(cropY, imageHeight - cropH));

  return { x: cropX, y: cropY, width: cropW, height: cropH };
}

function bilinearSample(data, width, height, fx, fy) {
  const x = Math.max(0, Math.min(width - 1.001, fx));
  const y = Math.max(0, Math.min(height - 1.001, fy));

  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;

  const tx = x - x0;
  const ty = y - y0;

  const v00 = data[y0 * width + x0];
  const v10 = data[y0 * width + x1];
  const v01 = data[y1 * width + x0];
  const v11 = data[y1 * width + x1];

  const top = v00 + (v10 - v00) * tx;
  const bottom = v01 + (v11 - v01) * tx;

  return top + (bottom - top) * ty;
}

function buildMaskCanvas({
  segmentation,
  cropRect,
  imageWidth,
  imageHeight,
  width,
  height,
}) {
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = width;
  maskCanvas.height = height;

  const maskCtx = maskCanvas.getContext("2d");
  const maskImage = maskCtx.createImageData(width, height);

  const maskScaleX = segmentation.width / imageWidth;
  const maskScaleY = segmentation.height / imageHeight;

  for (let y = 0; y < height; y++) {
    const srcY = cropRect.y + (y / height) * cropRect.height;
    const maskY = srcY * maskScaleY;

    for (let x = 0; x < width; x++) {
      const srcX = cropRect.x + (x / width) * cropRect.width;
      const maskX = srcX * maskScaleX;

      const confidence = bilinearSample(
        segmentation.data,
        segmentation.width,
        segmentation.height,
        maskX,
        maskY
      );

      const alpha = Math.max(0, Math.min(1, (confidence - 0.15) / 0.7));

      const i = (y * width + x) * 4;
      maskImage.data[i] = 255;
      maskImage.data[i + 1] = 255;
      maskImage.data[i + 2] = 255;
      maskImage.data[i + 3] = Math.round(alpha * 255);
    }
  }

  maskCtx.putImageData(maskImage, 0, 0);

  const smoothCanvas = document.createElement("canvas");
  smoothCanvas.width = width;
  smoothCanvas.height = height;

  const smoothCtx = smoothCanvas.getContext("2d");
  smoothCtx.filter = "blur(1.5px)";
  smoothCtx.drawImage(maskCanvas, 0, 0);

  return smoothCanvas;
}

function trimDarkBordersToCanvas(image, threshold = 22) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, width, height);

  const { data } = ctx.getImageData(0, 0, width, height);

  const isRowDark = (y) => {
    let dark = 0;
    for (let x = 0; x < width; x += 4) {
      const i = (y * width + x) * 4;
      if (data[i] < threshold && data[i + 1] < threshold && data[i + 2] < threshold) {
        dark++;
      }
    }
    return dark / Math.ceil(width / 4) > 0.92;
  };

  const isColDark = (x) => {
    let dark = 0;
    for (let y = 0; y < height; y += 4) {
      const i = (y * width + x) * 4;
      if (data[i] < threshold && data[i + 1] < threshold && data[i + 2] < threshold) {
        dark++;
      }
    }
    return dark / Math.ceil(height / 4) > 0.92;
  };

  let top = 0;
  let bottom = height;
  let left = 0;
  let right = width;

  while (top < height * 0.25 && isRowDark(top)) top++;
  while (bottom > height * 0.75 && isRowDark(bottom - 1)) bottom--;
  while (left < width * 0.25 && isColDark(left)) left++;
  while (right > width * 0.75 && isColDark(right - 1)) right--;

  if (right - left < width * 0.5 || bottom - top < height * 0.5) {
    return { canvas, width, height };
  }

  const trimmed = document.createElement("canvas");
  trimmed.width = right - left;
  trimmed.height = bottom - top;
  trimmed
    .getContext("2d")
    .drawImage(
      canvas,
      left,
      top,
      trimmed.width,
      trimmed.height,
      0,
      0,
      trimmed.width,
      trimmed.height
    );

  return { canvas: trimmed, width: trimmed.width, height: trimmed.height };
}

function stylizePortraitCanvas(sourceCanvas, bloomAlpha = 0.14) {
  const out = document.createElement("canvas");
  out.width = sourceCanvas.width;
  out.height = sourceCanvas.height;
  const ctx = out.getContext("2d");

  ctx.filter = "contrast(1.06) saturate(1.14) brightness(1.03)";
  ctx.drawImage(sourceCanvas, 0, 0);

  const bloom = document.createElement("canvas");
  bloom.width = Math.max(1, Math.round(out.width * 0.25));
  bloom.height = Math.max(1, Math.round(out.height * 0.25));
  const bCtx = bloom.getContext("2d");
  bCtx.filter = "blur(8px)";
  bCtx.drawImage(out, 0, 0, bloom.width, bloom.height);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = bloomAlpha;
  ctx.drawImage(bloom, 0, 0, out.width, out.height);
  ctx.restore();

  ctx.filter = "none";
  return out;
}

function drawProceduralBackground(ctx, width, height, styleId, rand) {
  const colors = STYLE_BACKGROUNDS[styleId] || STYLE_BACKGROUNDS.golden;
  const accents = STYLE_ACCENTS[styleId] || STYLE_ACCENTS.golden;

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.55, colors[1]);
  gradient.addColorStop(1, colors[2]);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 7; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const radius = width * (0.08 + rand() * 0.12);

    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, accents[i % accents.length] + "55");
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}

function drawPhotoBackground(ctx, bgImage, width, height) {
  const imgRatio = bgImage.naturalWidth / bgImage.naturalHeight;
  const targetRatio = width / height;

  let drawW = width;
  let drawH = height;

  if (imgRatio > targetRatio) {
    drawH = height;
    drawW = height * imgRatio;
  } else {
    drawW = width;
    drawH = width / imgRatio;
  }

  const dx = (width - drawW) / 2;
  const dy = (height - drawH) / 2;

  ctx.drawImage(bgImage, dx, dy, drawW, drawH);
}

function drawConfettiLayer(ctx, width, height, accents, rand, count, alphaScale = 1) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const color = accents[Math.floor(rand() * accents.length)];
    const kind = i % 4;

    ctx.globalAlpha = (0.35 + rand() * 0.5) * alphaScale;

    if (kind === 0) {
      const r = width * (0.006 + rand() * 0.012);
      ctx.fillStyle = "#fff8dc";
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.8);
      ctx.quadraticCurveTo(x, y, x + r * 1.8, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 1.8);
      ctx.quadraticCurveTo(x, y, x - r * 1.8, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 1.8);
      ctx.fill();
    } else if (kind === 1) {
      const w = width * (0.008 + rand() * 0.014);
      const h = w * 0.35;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.fillStyle = color;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    } else {
      const r = 2 + rand() * (width * 0.01);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  ctx.restore();
}

function applyColorGrade(ctx, width, height, theme, alpha = 0.16) {
  if (!theme?.gradeTint) return;

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, theme.gradeTint.warm);
  gradient.addColorStop(1, theme.gradeTint.cool);

  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawMetallicTitle(
  ctx,
  text,
  x,
  y,
  { font, top, mid, bot, glowColor, sizeRatio, canvasWidth }
) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const size = Math.round(canvasWidth * sizeRatio);
  ctx.font = `700 ${size}px ${font}`;

  const grad = ctx.createLinearGradient(0, y - size * 0.55, 0, y + size * 0.55);
  grad.addColorStop(0, top);
  grad.addColorStop(0.5, mid);
  grad.addColorStop(1, bot);

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = canvasWidth * 0.035;
  ctx.lineWidth = Math.max(3, canvasWidth * 0.008);
  ctx.strokeStyle = "rgba(35, 18, 4, 0.55)";
  ctx.strokeText(text, x, y);

  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function resolveWish(wishId = "classic", customWish = "") {
  const base = WISH_OPTIONS[wishId] || WISH_OPTIONS.classic;
  if (wishId === "custom") {
    const cleaned = String(customWish || "").trim().toUpperCase();
    return {
      year: base.year,
      message: cleaned || "HAPPY NEW YEAR",
    };
  }
  return base;
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function addNewYearDecorations(
  ctx,
  width,
  height,
  styleId,
  rand,
  fontId = "classic",
  wishId = "classic",
  customWish = ""
) {
  const theme = THEMES[styleId] || THEMES.golden;
  const accents = STYLE_ACCENTS[styleId] || STYLE_ACCENTS.golden;
  const fontOpt = FONT_OPTIONS[fontId] || FONT_OPTIONS.classic;
  const wishOpt = resolveWish(wishId, customWish);

  ctx.save();

  const topFade = ctx.createLinearGradient(0, 0, 0, height * 0.3);
  topFade.addColorStop(0, "rgba(0, 0, 0, 0.38)");
  topFade.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 0, width, height * 0.3);

  drawMetallicTitle(ctx, wishOpt.year, width / 2, height * 0.115, {
    font: fontOpt.titleFont,
    top: theme.titleTop,
    mid: theme.titleMid,
    bot: theme.titleBot,
    glowColor: theme.glowColor,
    sizeRatio: fontOpt.titleSizeRatio,
    canvasWidth: width,
  });

  const maxWidth = width * 0.88;
  const len = wishOpt.message.length;

  let msgSizeRatio = len > 34 ? 0.032 : len > 20 ? 0.038 : 0.048;
  const initialLines = wrapCanvasText(ctx, wishOpt.message, maxWidth);
  if (initialLines.length > 1) msgSizeRatio *= 0.85;

  let msgSize = Math.round(width * msgSizeRatio);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = theme.glowColor;
  ctx.shadowBlur = width * 0.018;
  ctx.fillStyle = theme.titleColor;

  let wrappedLines = [];
  while (msgSize >= Math.round(width * 0.024)) {
    ctx.font = `600 ${msgSize}px ${fontOpt.subtitleFont}`;
    wrappedLines = wrapCanvasText(ctx, wishOpt.message, maxWidth);
    if (wrappedLines.length <= 2) break;
    msgSize -= 2;
  }

  const lineHeight = msgSize * 1.25;
  const baseY = height * 0.185;

  wrappedLines.forEach((line, i) => {
    ctx.fillText(line, width / 2, baseY + i * lineHeight);
  });

  const lineW = width * 0.24;
  const lineY = baseY + wrappedLines.length * lineHeight + height * 0.012;
  ctx.shadowBlur = 0;
  ctx.strokeStyle = theme.titleColor;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = Math.max(1.5, width * 0.002);
  ctx.beginPath();
  ctx.moveTo(width / 2 - lineW, lineY);
  ctx.lineTo(width / 2 - width * 0.025, lineY);
  ctx.moveTo(width / 2 + width * 0.025, lineY);
  ctx.lineTo(width / 2 + lineW, lineY);
  ctx.stroke();

  drawConfettiLayer(ctx, width, height, accents, rand, 36, 0.85);

  ctx.restore();
}

export async function createMakeoverImage(
  photo,
  styleId,
  format = "portrait",
  fontId = "classic",
  wishId = "classic",
  customWish = ""
) {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const theme = THEMES[styleId] || THEMES.golden;
  const { width, height } = getTargetSize(format);
  const seed = hashSeed(
    `${photo?.name || ""}:${photo?.size || 0}:${styleId}:${format}:${fontId}:${wishId}:${customWish}`
  );
  const rand = mulberry32(seed);

  const rawImage = await loadImage(photo);
  const rawW = rawImage.naturalWidth || rawImage.width;
  const rawH = rawImage.naturalHeight || rawImage.height;
  const {
    canvas: trimmedSource,
    width: srcW,
    height: srcH,
  } = trimDarkBordersToCanvas(rawImage);

  let segmentation;
  let segSource = trimmedSource;
  let segW = srcW;
  let segH = srcH;

  try {
    segmentation = await segmentPerson(trimmedSource);
  } catch {
    segmentation = await segmentPerson(rawImage);
    segSource = rawImage;
    segW = rawW;
    segH = rawH;
  }

  const subjectBounds = findSubjectBounds(segmentation);
  const cropRect = computeCropRect({
    imageWidth: segW,
    imageHeight: segH,
    subjectBounds,
    maskWidth: segmentation.width,
    maskHeight: segmentation.height,
    targetWidth: width,
    targetHeight: height,
  });

  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = width;
  sourceCanvas.height = height;
  sourceCanvas
    .getContext("2d")
    .drawImage(
      segSource,
      cropRect.x,
      cropRect.y,
      cropRect.width,
      cropRect.height,
      0,
      0,
      width,
      height
    );

  const styledForeground = stylizePortraitCanvas(sourceCanvas, 0.14);

  const maskCanvas = buildMaskCanvas({
    segmentation,
    cropRect,
    imageWidth: segW,
    imageHeight: segH,
    width,
    height,
  });

  const foregroundCanvas = document.createElement("canvas");
  foregroundCanvas.width = width;
  foregroundCanvas.height = height;
  const foregroundCtx = foregroundCanvas.getContext("2d");

  foregroundCtx.drawImage(styledForeground, 0, 0);
  applyColorGrade(foregroundCtx, width, height, theme, 0.14);
  foregroundCtx.globalCompositeOperation = "destination-in";
  foregroundCtx.drawImage(maskCanvas, 0, 0);

  const outputCanvas = document.createElement("canvas");
  outputCanvas.width = width;
  outputCanvas.height = height;
  const ctx = outputCanvas.getContext("2d");

  const bgImage = await tryLoadThemeBackground(theme.background);
  const accents = STYLE_ACCENTS[styleId] || STYLE_ACCENTS.golden;

  if (bgImage) {
    const bgCanvas = document.createElement("canvas");
    bgCanvas.width = width;
    bgCanvas.height = height;
    const bgCtx = bgCanvas.getContext("2d");
    drawPhotoBackground(bgCtx, bgImage, width, height);

    const stylizedBg = stylizePortraitCanvas(bgCanvas, 0.18);
    ctx.drawImage(stylizedBg, 0, 0);
    applyColorGrade(ctx, width, height, theme, 0.22);
  } else {
    drawProceduralBackground(ctx, width, height, styleId, rand);
  }

  drawConfettiLayer(ctx, width, height, accents, rand, 28, 0.55);
  ctx.drawImage(foregroundCanvas, 0, 0);
  addNewYearDecorations(
    ctx,
    width,
    height,
    styleId,
    rand,
    fontId,
    wishId,
    customWish
  );

  return new Promise((resolve, reject) => {
    outputCanvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to create the makeover image."));
          return;
        }
        resolve(URL.createObjectURL(blob));
      },
      "image/jpeg",
      0.92
    );
  });
}
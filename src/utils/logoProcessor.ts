/**
 * Safely processes an uploaded school emblem/logo image into a crisp, compact
 * PNG/WebP/JPEG data URL (max 180x180px, <= 95,000 chars) suitable for Firestore
 * persistence, localStorage caching, and 100%-scale print/PDF rendering without
 * CORS or blob-URL iframe issues.
 */
const MAX_DATA_URL_CHARS = 95000;
const MAX_ALLOWED_CHARS = 180000;
const MAX_DIMENSION = 180;
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|bmp|svg)$/i;

export function isValidLogoDataUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > MAX_ALLOWED_CHARS) return false;
  const parts = value.split(';base64,');
  if (parts.length !== 2 || parts[1].length < 8) return false;
  return (
    parts[0] === 'data:image/png' ||
    parts[0] === 'data:image/jpeg' ||
    parts[0] === 'data:image/webp'
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result);
      } else {
        reject(new Error('රූප ගොනුව කියවීමට නොහැකි විය.'));
      }
    };
    reader.onerror = () => reject(new Error('රූප ගොනුව කියවීමේ දෝෂයකි.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('මෙම රූප ගොනුව පූරණය කළ නොහැක. PNG හෝ JPG රූපයක් තෝරන්න.'));
    img.src = src;
  });
}

export async function processSchoolLogoFile(file: File): Promise<string> {
  const hasImageMime = Boolean(file.type && file.type.startsWith('image/'));
  const hasImageExt = IMAGE_EXT_REGEX.test(file.name || '');

  if (!hasImageMime && !hasImageExt) {
    throw new Error('කරුණාකර PNG, JPG, WebP හෝ SVG රූප ගොනුවක් තෝරන්න.');
  }
  if (file.size === 0) {
    throw new Error('තෝරාගත් ගොනුව හිස්ය. වෙනත් රූපයක් තෝරන්න.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('ගොනුව විශාල වැඩිය (උපරිම 12 MB).');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const srcW = img.naturalWidth || img.width || MAX_DIMENSION;
  const srcH = img.naturalHeight || img.height || MAX_DIMENSION;
  const maxSide = Math.max(srcW, srcH) || MAX_DIMENSION;
  const scale = Math.min(1, MAX_DIMENSION / maxSide);
  const targetW = Math.max(24, Math.round(srcW * scale));
  const targetH = Math.max(24, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('බ්‍රවුසරයේ රූප සැකසීම අසාර්ථක විය.');
  }

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // 1. Prefer transparent PNG for crisp school crests
  let dataUrl = canvas.toDataURL('image/png');
  if (isValidLogoDataUrl(dataUrl) && dataUrl.length <= MAX_DATA_URL_CHARS) {
    return dataUrl;
  }

  // 2. Try transparent WebP (much smaller while keeping transparent background)
  try {
    const webp = canvas.toDataURL('image/webp', 0.86);
    if (isValidLogoDataUrl(webp) && webp.length <= MAX_DATA_URL_CHARS) {
      return webp;
    }
  } catch {
    // WebP encoding not supported on this browser; continue to JPEG
  }

  // 3. Fallback to crisp JPEG on white background
  const jpegCanvas = document.createElement('canvas');
  jpegCanvas.width = targetW;
  jpegCanvas.height = targetH;
  const jCtx = jpegCanvas.getContext('2d');
  if (jCtx) {
    jCtx.fillStyle = '#FFFFFF';
    jCtx.fillRect(0, 0, targetW, targetH);
    jCtx.imageSmoothingEnabled = true;
    jCtx.imageSmoothingQuality = 'high';
    jCtx.drawImage(canvas, 0, 0, targetW, targetH);
    dataUrl = jpegCanvas.toDataURL('image/jpeg', 0.85);
    if (isValidLogoDataUrl(dataUrl) && dataUrl.length <= MAX_DATA_URL_CHARS) {
      return dataUrl;
    }
  }

  // 4. Compact 128px JPEG fallback for very dense high-entropy photos
  const smallScale = Math.min(1, 128 / Math.max(targetW, targetH));
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = Math.max(24, Math.round(targetW * smallScale));
  smallCanvas.height = Math.max(24, Math.round(targetH * smallScale));
  const sCtx = smallCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#FFFFFF';
    sCtx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
    sCtx.imageSmoothingEnabled = true;
    sCtx.imageSmoothingQuality = 'high';
    sCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
    dataUrl = smallCanvas.toDataURL('image/jpeg', 0.78);
  }

  if (!isValidLogoDataUrl(dataUrl) || dataUrl.length > MAX_ALLOWED_CHARS) {
    throw new Error('ලාංඡන ගොනුව කුඩා කළ නොහැක. කුඩා PNG හෝ JPG රූපයක් භාවිත කරන්න.');
  }
  return dataUrl;
}

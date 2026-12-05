// Sends one photo to the server for diagnosis.
export async function requestDiagnosis(image, crop, lang) {
  const res = await fetch('/api/diagnose', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, crop, lang }),
    signal: AbortSignal.timeout(40000)
  });
  if (!res.ok) throw new Error('server_' + res.status);
  return res.json();
}

// Shrinks the photo on the phone so weak networks can send it.
// Real camera photos are large and sometimes unusual (12MP+ JPEGs,
// EXIF rotation, HEIC), so decoding tries three paths in order:
// createImageBitmap (memory-friendly, honors EXIF), then an Image
// element, then the original file bytes when it is a small enough JPEG.
const MAX_EDGE = 1024;
const MAX_ORIGINAL_BYTES = 3 * 1024 * 1024; // server accepts ~4M base64 chars

function drawScaled(source, width, height) {
  if (!width || !height) throw new Error('bad_photo');
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no_canvas');
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function decodeWithBitmap(file) {
  if (typeof createImageBitmap !== 'function') throw new Error('no_bitmap');
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    return drawScaled(bmp, bmp.width, bmp.height);
  } finally {
    if (bmp.close) bmp.close();
  }
}

function decodeWithImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        resolve(drawScaled(img, img.naturalWidth, img.naturalHeight));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('bad_photo'));
    };
    img.src = url;
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('read_fail'));
    reader.readAsDataURL(file);
  });
}

export async function compressPhoto(file) {
  let canvas = null;
  try {
    canvas = await decodeWithBitmap(file);
  } catch {
    canvas = await decodeWithImage(file); // throws bad_photo when undecodable
  }
  const image = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];
  // A failed draw can encode as a tiny blank JPEG; treat that as failure.
  if (!image || image.length < 500) throw new Error('bad_encode');
  return { image, thumb: canvas.toDataURL('image/jpeg', 0.35) };
}

// Used when neither decode path works: send the original JPEG untouched.
export async function originalPhoto(file) {
  if (file.type !== 'image/jpeg' || file.size > MAX_ORIGINAL_BYTES) {
    throw new Error('bad_photo');
  }
  const image = await fileToBase64(file);
  if (!image || image.length < 500) throw new Error('bad_photo');
  return { image, thumb: 'data:image/jpeg;base64,' + image };
}

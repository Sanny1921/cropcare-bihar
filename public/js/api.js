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
export function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve({
        image: canvas.toDataURL('image/jpeg', 0.7).split(',')[1],
        thumb: canvas.toDataURL('image/jpeg', 0.35)
      });
    };
    img.onerror = () => reject(new Error('bad_photo'));
    img.src = url;
  });
}

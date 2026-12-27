const MAX_DIMENSION = 1600;
const QUALITY = 0.82;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB Supabase bucket limit

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Unsupported file type (${file.type || 'unknown'}). Please choose JPG, PNG, WebP, or AVIF images.`;
  }
  if (file.size > 20 * 1024 * 1024) {
    return 'Image file is too large (over 20 MB before compression).';
  }
  return null;
}

/**
 * Compresses and resizes an image client-side before uploading to Supabase Storage.
 * Helps stay well within Supabase Free Plan 1 GB storage and makes mobile loads faster.
 */
export async function compressImageForUpload(file: File): Promise<Blob> {
  // If browser already supports small WebP/AVIF below 400 KB, keep original if valid.
  if (
    (file.type === 'image/webp' || file.type === 'image/avif') &&
    file.size <= 400 * 1024
  ) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          if (blob.size > MAX_UPLOAD_BYTES) {
            // Secondary lower-quality pass to respect Free Plan 5 MB bucket limit
            canvas.toBlob(
              (smallerBlob) => {
                if (smallerBlob && smallerBlob.size <= MAX_UPLOAD_BYTES) {
                  resolve(smallerBlob);
                } else {
                  reject(
                    new Error(
                      'Compressed image still exceeds 5 MB limit. Please choose a smaller photo.'
                    )
                  );
                }
              },
              'image/webp',
              0.65
            );
            return;
          }
          resolve(blob);
        },
        'image/webp',
        QUALITY
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };

    img.src = objectUrl;
  });
}

export function getExtensionFromBlob(blob: Blob): string {
  if (blob.type === 'image/webp') return 'webp';
  if (blob.type === 'image/avif') return 'avif';
  if (blob.type === 'image/png') return 'png';
  return 'jpg';
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_DIMENSION = 1920;

export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  fileName: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" must be a JPEG, PNG, or WebP image.`;
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return `"${file.name}" exceeds the 5MB upload limit.`;
  }
  return null;
}

export async function compressImageToWebp(file: File): Promise<CompressedImageResult> {
  const error = validateImageFile(file);
  if (error) {
    throw new Error(error);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to decode image "${file.name}".`));
      image.src = objectUrl;
    });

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
      throw new Error('Canvas 2D context unavailable for image compression.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Image compression failed.'));
        },
        'image/webp',
        0.82
      );
    });

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to encode compressed image.'));
      reader.readAsDataURL(blob);
    });

    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
    return {
      blob,
      dataUrl,
      fileName: `${baseName}-${Date.now()}.webp`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

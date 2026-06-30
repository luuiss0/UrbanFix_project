/**
 * Utility for client-side image validation and compression
 */
export function compressImage(
  file: File,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.7
): Promise<{
  file: File;
  reductionPercent: number;
  originalSize: number;
  compressedSize: number;
  originalWidth: number;
  originalHeight: number;
  compressedWidth: number;
  compressedHeight: number;
}> {
  return new Promise((resolve) => {
    const originalSize = file.size;

    // Resolve immediately if file is not an image
    if (!file.type.startsWith("image/")) {
      resolve({
        file,
        reductionPercent: 0,
        originalSize,
        compressedSize: originalSize,
        originalWidth: 0,
        originalHeight: 0,
        compressedWidth: 0,
        compressedHeight: 0,
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const originalWidth = img.width;
        const originalHeight = img.height;
        let width = img.width;
        let height = img.height;

        // Calculate aspect-ratio dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            file,
            reductionPercent: 0,
            originalSize,
            compressedSize: originalSize,
            originalWidth,
            originalHeight,
            compressedWidth: originalWidth,
            compressedHeight: originalHeight,
          });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: "image/jpeg",
                lastModified: Date.now(),
              });
              const compressedSize = compressedFile.size;
              const reductionPercent = Math.max(
                0,
                Math.round(((originalSize - compressedSize) / originalSize) * 100)
              );

              resolve({
                file: compressedFile,
                reductionPercent,
                originalSize,
                compressedSize,
                originalWidth,
                originalHeight,
                compressedWidth: width,
                compressedHeight: height,
              });
            } else {
              resolve({
                file,
                reductionPercent: 0,
                originalSize,
                compressedSize: originalSize,
                originalWidth,
                originalHeight,
                compressedWidth: originalWidth,
                compressedHeight: originalHeight,
              });
            }
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => {
        resolve({
          file,
          reductionPercent: 0,
          originalSize,
          compressedSize: originalSize,
          originalWidth: 0,
          originalHeight: 0,
          compressedWidth: 0,
          compressedHeight: 0,
        });
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      resolve({
        file,
        reductionPercent: 0,
        originalSize,
        compressedSize: originalSize,
        originalWidth: 0,
        originalHeight: 0,
        compressedWidth: 0,
        compressedHeight: 0,
      });
    };
    reader.readAsDataURL(file);
  });
}

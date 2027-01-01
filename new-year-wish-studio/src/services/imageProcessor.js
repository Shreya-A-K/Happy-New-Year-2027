
export async function createMakeoverImage(photo, style) {
  let objectUrl;

  try {
    if (!(photo instanceof Blob)) {
      throw new Error("Invalid image file.");
    }

    objectUrl = URL.createObjectURL(photo);

    const image = new Image();
    image.decoding = "async";

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(
        new Error("The browser could not load this image.")
      );

      image.src = objectUrl;
    });

    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("Image dimensions are invalid.");
    }

    const maxDimension = 1600;
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.naturalWidth, image.naturalHeight)
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Canvas is unavailable.");
    }

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const gradients = {
      golden: ["rgba(255, 190, 70, 0.16)", "rgba(120, 65, 15, 0.08)"],
      midnight: ["rgba(70, 100, 180, 0.16)", "rgba(10, 15, 50, 0.12)"],
      rose: ["rgba(255, 120, 160, 0.16)", "rgba(100, 30, 70, 0.08)"],
      emerald: ["rgba(40, 160, 110, 0.16)", "rgba(10, 70, 50, 0.08)"],
    };

    const colors = gradients[style] || gradients.golden;

    const gradient = ctx.createLinearGradient(
      0, 0, canvas.width, canvas.height
    );

    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const result = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Image export failed."));
        },
        "image/jpeg",
        0.9
      );
    });

    return URL.createObjectURL(result);

  } catch (error) {
    console.error("Makeover processing error:", error);
    throw error;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

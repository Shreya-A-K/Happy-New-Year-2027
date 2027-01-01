
export async function createMakeoverImage(photo, style) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Limit output dimensions for mobile performance.
        const maxDimension = 1600;
        const scale = Math.min(
          1,
          maxDimension / Math.max(image.width, image.height)
        );

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        // Apply a subtle festive colour treatment.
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

        resolve(canvas.toDataURL("image/jpeg", 0.9));
      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => reject(new Error("Unable to process this image."));

    image.src = URL.createObjectURL(photo);
  });
}

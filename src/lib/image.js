const BANNER_WIDTH = 1200;
const BANNER_HEIGHT = 750;

/** Crop an image file to the banner shape and shrink it, so uploads stay small. */
export async function prepareBanner(file) {
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error("That image couldn't be read. Try a JPEG, PNG or WebP.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = BANNER_WIDTH;
  canvas.height = BANNER_HEIGHT;
  const context = canvas.getContext("2d");
  context.fillStyle = "white";
  context.fillRect(0, 0, BANNER_WIDTH, BANNER_HEIGHT);

  const scale = Math.max(BANNER_WIDTH / image.width, BANNER_HEIGHT / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  context.drawImage(image, (BANNER_WIDTH - width) / 2, (BANNER_HEIGHT - height) / 2, width, height);
  image.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  if (!blob) throw new Error("That image couldn't be processed.");
  return blob;
}

/** One of Loop's own cover images, ready to upload as an event's image. */
export async function fetchCover(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("That cover couldn't be loaded.");
  return response.blob();
}

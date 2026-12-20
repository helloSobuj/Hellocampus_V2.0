export type SchoolPhotos = Record<string, string>;

function photoKey(school: string) {
  return "hellocampus.demo-school-photos." + school;
}

export function readSchoolPhotos(school: string): SchoolPhotos {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(photoKey(school)) ?? "{}",
    );
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === "string" &&
          entry[1].startsWith("data:image/png;base64,"),
      ),
    );
  } catch {
    return {};
  }
}

export function saveSchoolPhoto(
  school: string,
  profile: string,
  photo?: string,
) {
  const photos = readSchoolPhotos(school);
  if (photo) photos[profile] = photo;
  else delete photos[profile];
  localStorage.setItem(photoKey(school), JSON.stringify(photos));
  return photos;
}

export async function prepareProfilePhoto(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 4 * 1024 * 1024
  ) {
    throw new Error("photo-format");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 240 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("photo-context");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    bitmap.close();
  }
}

import student0 from "./portraits/student-0.webp";
import student1 from "./portraits/student-1.webp";
import student2 from "./portraits/student-2.webp";
import student3 from "./portraits/student-3.webp";
import student4 from "./portraits/student-4.webp";
import student5 from "./portraits/student-5.webp";

export type SchoolPhotos = Record<string, string>;

const sampleStudentPhotos: SchoolPhotos = {
  "student-9-A-12": student0,
  "student-7-B-5": student3,
  "student-10-A-3": student1,
  "student-6-C-21": student4,
  "student-8-A-9": student2,
  "student-6-B-17": student5,
  "student-9-A-1": student3,
  "student-10-A-7": student0,
  "student-8-B-14": student4,
  "student-7-A-11": student1,
  "student-9-B-18": student5,
  "student-10-B-6": student2,
};

export function getSchoolPhoto(photos: SchoolPhotos, key: string) {
  return photos[key] ?? sampleStudentPhotos[key];
}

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

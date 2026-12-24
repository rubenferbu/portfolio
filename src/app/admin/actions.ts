"use server";

import { put } from "@vercel/blob";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { requireAdmin } from "@/src/auth";
import { contentKeys, saveConfigValue, saveConfigValues } from "@/src/lib/global-config";

export async function uploadFile(formData: FormData) {
  await requireAdmin();
  const field = formData.get("fieldName");
  if (field !== "photo" && field !== "cv") throw new Error("Campo incorrecto");
  const file = formData.get(field);
  if (!(file instanceof File) || !file.size || file.size > 4 * 1024 * 1024) {
    throw new Error("Archivo no permitido");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  let body = bytes;
  if (field === "cv") {
    if (file.type !== "application/pdf" || bytes.toString("ascii", 0, 5) !== "%PDF-"
      || !(await PDFDocument.load(bytes, { throwOnInvalidObject: true })).getPageCount()) {
      throw new Error("PDF incorrecto");
    }
  } else {
    const image = sharp(bytes, { limitInputPixels: 16000000, failOn: "warning" });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format) || file.type !== "image/" + format) {
      throw new Error("Imagen incorrecta");
    }
    body = Buffer.from(await image.rotate().resize(1024, 1024, { fit: "inside", withoutEnlargement: true }).webp().toBuffer());
  }

  // Keep the previous blob intact even if the config write times out.
  const name = crypto.randomUUID() + (field === "cv" ? ".pdf" : ".webp");
  await put(name, body, {
    access: "private", addRandomSuffix: false,
    contentType: field === "cv" ? "application/pdf" : "image/webp",
  });
  const url = "/api/files/" + name;
  await saveConfigValue(field === "cv" ? "cvUrl" : "photoUrl", url);
  return url;
}

export async function updateContent(formData: FormData) {
  await requireAdmin();
  const items = contentKeys.map(key => {
    const value = formData.get(key);
    if (typeof value !== "string" || !value.trim() || value.length > 3000
      || (key.endsWith("Points") && value.split("\n").length > 12)) {
      throw new Error("Contenido incorrecto");
    }
    return { key, value: value.trim() };
  });
  await saveConfigValues(items);
}

import { approvedFile } from "@/src/lib/global-config";
import { get } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const [pathname] = path;
  const pdf = /\.pdf$/i.test(pathname);
  const allowed = await approvedFile(pdf ? "cvUrl" : "photoUrl");
  if (path.length !== 1 || allowed !== "/api/files/" + encodeURIComponent(pathname)) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const result = await get(pathname, { access: "private" });

    if (!result?.stream || (pdf ? result.blob.contentType !== "application/pdf"
      : !["image/jpeg", "image/png", "image/webp"].includes(result.blob.contentType))) {
      return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType ?? "application/octet-stream",
        "Content-Disposition": pdf ? "attachment; filename=cv.pdf" : "inline",
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }
}
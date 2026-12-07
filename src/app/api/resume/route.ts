import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const RESUME_FILE_PATH = path.join(process.cwd(), "public", "Ujwal_Sree_Resume.pdf");
const DOWNLOAD_FILENAME = "Ujwal_Sree_Resume.pdf";

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const isViewMode = searchParams.get("mode") === "view";
  const disposition = isViewMode ? "inline" : "attachment";

  try {
    const pdfBuffer = await readFile(RESUME_FILE_PATH);
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${DOWNLOAD_FILENAME}"`,
        "Content-Length": String(pdfBuffer.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Resume file is currently unavailable." },
      { status: 404 }
    );
  }
}

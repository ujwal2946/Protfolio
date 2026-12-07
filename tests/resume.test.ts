import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/resume/route";

describe("GET /api/resume", () => {
  it("serves the actual PDF as an attachment with Ujwal_Sree_Resume.pdf filename", async () => {
    const response = await GET(new Request("http://localhost/api/resume"));

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="Ujwal_Sree_Resume.pdf"'
    );
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");

    const servedBytes = Buffer.from(await response.arrayBuffer());
    const expectedBytes = await readFile(
      path.join(process.cwd(), "public", "Ujwal_Sree_Resume.pdf")
    );

    expect(servedBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(servedBytes.equals(expectedBytes)).toBe(true);
  });

  it("supports inline viewing mode and ignores arbitrary query parameters", async () => {
    const response = await GET(
      new Request("http://localhost/api/resume?mode=view&file=../../.env")
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Disposition")).toBe(
      'inline; filename="Ujwal_Sree_Resume.pdf"'
    );
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
  });
});

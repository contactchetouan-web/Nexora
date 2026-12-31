import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { resources } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("resource");
  if (!id) return NextResponse.json({ error: "Ressource manquante." }, { status: 400 });
  const [resource] = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
  if (!resource) return NextResponse.json({ error: "Ressource introuvable." }, { status: 404 });
  if (resource.externalUrl && !resource.fileData) {
    return NextResponse.redirect(resource.externalUrl);
  }
  if (!resource.fileData) {
    return NextResponse.json({ error: "Aucun fichier associé à cette ressource." }, { status: 404 });
  }
  const buffer = Buffer.from(resource.fileData, "base64");
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": resource.fileType ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(resource.fileName ?? "ressource")}"`,
      "Content-Length": String(buffer.length),
    },
  });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { subtitle: { contains: q, mode: "insensitive" } },
        { hairOrigin: { contains: q, mode: "insensitive" } },
        { laceDetails: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
        { variants: { some: { texture: { contains: q, mode: "insensitive" } } } },
        { variants: { some: { colour: { contains: q, mode: "insensitive" } } } },
      ],
    },
    take: 6,
    select: {
      id: true,
      name: true,
      slug: true,
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
      variants: { where: { isActive: true }, orderBy: { priceMinor: "asc" }, take: 1, select: { priceMinor: true } },
    },
  });

  return NextResponse.json({
    results: products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category.name,
      imageUrl: p.images[0]?.url ?? "/images/wig-deep-curl.jpg",
      minPriceMinor: p.variants[0]?.priceMinor ?? 0,
    })),
  });
}


// /app/api/products/route.js
import { PrismaClient } from "../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(req) {
  try {
    const products = await prisma.products.findMany({
      take: 24,
      include: {
        product_images: true,
        categories: true,
      },
      orderBy: { created_at: "desc" },
    });

    const formatted = products.map((p) => {
      const mainImage =
        p.product_images?.find((img) => img.is_main) ||
        p.product_images?.[0] ||
        null;

      return {
        id: p.product_id,
        name: p.name,
        description: p.description,
        price: p.price ? p.price.toString() : "0.00",
        stock: p.stock_quantity ?? 0,
        category: p.categories?.name ?? "Others",
        image: mainImage?.image_url || "/assets/images/noimage.png",
      };
    });

    return new Response(JSON.stringify(formatted), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return new Response(JSON.stringify([]), { status: 500 });
  }
}

// /app/api/shop/route.js
import { PrismaClient } from "../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const category_id = searchParams.get("category");

  try {
    const products = await prisma.products.findMany({
      include: {
        product_images: true,
        categories: true,
      },
      where:
        category_id && Number(category_id) !== 0
          ? { category_id: Number(category_id) }
          : {}, // 👈 empty filter = all products
      take: 20,
      orderBy: { created_at: "desc" },
    });

    const categories = await prisma.categories.findMany({
      where: { parent_category_id: null },
      include: { other_categories: true },
    });

    return new Response(
      JSON.stringify({
        products: products.map((p) => {
          const img =
            p.product_images.find((img) => img.is_main) ||
            p.product_images[0] ||
            null;
          return {
            id: p.product_id,
            name: p.name,
            description: p.description,
            price: p.price ? p.price.toString() : "0.00",
            stock: p.stock_quantity ?? 0,
            category: p.categories?.name ?? "Others",
            image: img?.image_url || "/assets/images/thumbs/product-two-img1.png",
          };
        }),
        categories: categories.map((c) => ({
          id: c.category_id,
          name: c.name,
          children: c.other_categories.map((child) => ({
            id: child.category_id,
            name: child.name,
          })),
        })),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("GET /api/shop error:", error);
    return new Response(JSON.stringify({ products: [], categories: [] }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}


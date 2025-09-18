import { NextResponse } from "next/server";
import { PrismaClient } from "../../../../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.products.findUnique({
      where: { product_id: Number(params.id) },
      include: {
        categories: {
          select: { name: true },
        },
        product_images: {
          select: {
            image_id: true,
            image_url: true,
            alt_text: true,
            is_main: true,
          },
        },
        product_reviews: {
          include: {
            users: {
              select: { name: true, email: true },
            },
          },
          orderBy: { created_at: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

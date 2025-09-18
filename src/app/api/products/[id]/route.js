// app/api/products/[id]/route.js
import { NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';

const prisma = new PrismaClient();

export async function GET(req, context) {
  try {
    const { params } = context;
    const productId = parseInt(params.id, 10);

    const product = await prisma.products.findUnique({
      where: { product_id: productId },
      include: {
        product_images: true,
        product_reviews: {
          include: {
            users: {
              select: {
                user_id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        categories: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

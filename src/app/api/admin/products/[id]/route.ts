import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../../generated/prisma';

const prisma = new PrismaClient();

// GET single product
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.products.findUnique({
      where: { product_id: Number(params.id) },
      include: {
        product_images: true,
        categories: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// PUT update product
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;   // ✅ await params
  try {
    const body = await request.json();
    const {
      name,
      description,
      price,
      stock_quantity,
      category_id,
      sku,
      weight,
      height,
      width,
      length,
      is_active,
      images,
    } = body;

    // Check if another product with the same SKU exists
    const existingProduct = await prisma.products.findFirst({
      where: {
        sku,
        NOT: { product_id: Number(id) },
      },
    });

    if (existingProduct) {
      return NextResponse.json(
        { error: 'Another product with this SKU already exists' },
        { status: 400 }
      );
    }

    // Update product
    const product = await prisma.products.update({
      where: { product_id: Number(id) },
      data: {
        name,
        description,
        price,
        stock_quantity,
        category_id,
        sku,
        weight,
        height,
        width,
        length,
        is_active,
      },
      include: {
        product_images: true,
        categories: true,
      },
    });

    // Handle images
    if (images && images.length > 0) {
      // Delete existing
      await prisma.product_images.deleteMany({
        where: { product_id: Number(id) },
      });

      // Insert new
      await prisma.product_images.createMany({
        data: images.map((img: any) => ({
          product_id: Number(id),
          image_url: img.url,       // ✅ match your DB column
          alt_text: img.alt_text,
          is_main: img.is_primary,  // ✅ match your DB column
        })),
      });
    }

    // Fetch the updated product with images
    const updatedProduct = await prisma.products.findUnique({
      where: { product_id: Number(id) },
      include: {
        product_images: true,
        categories: true,
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}


// DELETE product
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Delete product images first
    await prisma.product_images.deleteMany({
      where: { product_id: Number(params.id) },
    });

    // Then delete the product
    await prisma.products.delete({
      where: { product_id: Number(params.id) },
    });

    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
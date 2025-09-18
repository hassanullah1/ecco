import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../../../../generated/prisma';

const prisma = new PrismaClient();

// DELETE product image
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; imageId: string } }
) {
  try {
    // Delete the image
    await prisma.product_images.delete({
      where: { image_id: Number(params.imageId) },
    });

    return NextResponse.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    return NextResponse.json(
      { error: 'Failed to delete image' },
      { status: 500 }
    );
  }
}
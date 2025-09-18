import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../../../generated/prisma';

const prisma = new PrismaClient();

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);
    const { tracking_number } = await request.json();

    const updatedOrder = await prisma.orders.update({
      where: { order_id: orderId },
      data: { tracking_number },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error('Failed to update tracking number:', error);
    return NextResponse.json(
      { error: 'Failed to update tracking number' },
      { status: 500 }
    );
  }
}
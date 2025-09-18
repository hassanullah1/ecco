import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../../../generated/prisma';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);

    // First get the order and payment details
    const order = await prisma.orders.findUnique({
      where: { order_id: orderId },
      include: { 
        payments_orders_payment_idTopayments: true,
        order_items: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

  if (!order.payments_orders_payment_idTopayments) {
  return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
}

const payment = order.payments_orders_payment_idTopayments;


    // Update payment status to refunded
    const updatedPayment = await prisma.payments.update({
      where: { payment_id: payment.payment_id },
      data: { status: 'refunded' as any }, // Cast to any to avoid type issues
    });

    // Update order status to cancelled
    const updatedOrder = await prisma.orders.update({
      where: { order_id: orderId },
      data: { status: 'cancelled' as any }, // Cast to any to avoid type issues
    });

    // Restore product stock
    for (const item of order.order_items) {
      await prisma.products.update({
        where: { product_id: item.product_id },
        data: {
          stock_quantity: {
            increment: item.quantity,
          },
        },
      });
    }

    return NextResponse.json({ message: 'Refund processed successfully' });
  } catch (error) {
    console.error('Refund error:', error);
    return NextResponse.json(
      { error: 'Failed to process refund' },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "../../../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);

    const order = await prisma.orders.findUnique({
      where: { order_id: orderId },
      include: {
        users: {
          // ✅ FIXED
          select: {
            user_id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        shipping_addresses: true, // ✅ FIXED
        order_items: {
          include: {
            products: {
              select: { name: true },
            },
          },
        },
        payments_orders_payment_idTopayments: {
          // ✅ FIXED
          select: {
            payment_id: true,
            payment_method: true,
            amount: true,
            status: true,
            transaction_id: true,
            payment_date: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Transform items
    const orderItems = order.order_items.map((item) => ({
      order_item_id: item.order_item_id,
      product_id: item.product_id,
      name: item.products?.name,
      price: Number(item.price), // ✅ convert here
      quantity: item.quantity,
      total: Number(item.price) * item.quantity,
    }));

    const total_amount = orderItems.reduce((sum, item) => sum + item.total, 0);

    const orderData = {
      order_id: order.order_id,
      user_id: order.user_id,
      total_amount: Number(order.total_amount),
      status: order.status,
      order_date: order.order_date,
      tracking_number: order.tracking_number,
      shipping_address_id: order.shipping_address_id,
      user: order.users, // ✅ fixed
      shipping_address: order.shipping_addresses, // ✅ fixed
      order_items: orderItems,
      payment: order.payments_orders_payment_idTopayments
        ? {
            ...order.payments_orders_payment_idTopayments,
            amount: Number(order.payments_orders_payment_idTopayments.amount), // ✅
          }
        : null, // ✅ fixed
    };

   

    return NextResponse.json(orderData);
  } catch (error) {
    console.error("Failed to fetch order:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);
    const { status } = await request.json();

    // Validate the status
    const validStatuses = [
      "pending",
      "paid",
      "shipped",
      "delivered",
      "cancelled",
    ];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updatedOrder = await prisma.orders.update({
      where: { order_id: orderId },
      data: { status: status as any }, // Cast to any to avoid type issues
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Failed to update order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}

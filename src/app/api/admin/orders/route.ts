// app/api/admin/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "../../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Pagination parameters
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Filter parameters
    const searchTerm = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    // Sort parameters
    const sortBy = searchParams.get("sortBy") || "order_date";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    // Build where clause for filtering
    const where: any = {};

    if (searchTerm) {
      where.OR = [
        { order_id: parseInt(searchTerm) || 0 },
        { users: { name: { contains: searchTerm, mode: "insensitive" } } },
        { users: { email: { contains: searchTerm, mode: "insensitive" } } },
      ];
    }

    if (status && status !== "all") {
      where.status = status;
    }

    // Build orderBy clause for sorting
    let orderBy: any = {};

    switch (sortBy) {
      case "order_id":
        orderBy = { order_id: sortOrder };
        break;
      case "total_amount":
        orderBy = { total_amount: sortOrder };
        break;
      case "order_date":
      default:
        orderBy = { order_date: sortOrder };
    }

    // Get orders with pagination, filtering, and sorting
    const [orders, total] = await Promise.all([
      prisma.orders.findMany({
        skip,
        take: limit,
        where,
        orderBy,
        include: {
          users: {
            select: {
              name: true,
              email: true,
            },
          },
          // If you want the single payment linked by payment_id
          payments_orders_payment_idTopayments: {
            select: {
              payment_method: true,
              status: true,
            },
          },
          // If you want all payments linked by order_id
          payments_payments_order_idToorders: {
            select: {
              payment_method: true,
              status: true,
            },
          },
          order_items: {
            include: {
              products: {
                include: {
                  product_images: {
                    where: { is_main: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.orders.count({ where }),
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status } = await request.json();
    const orderId = parseInt(params.id);

    const updatedOrder = await prisma.orders.update({
      where: { order_id: orderId },
      data: { status },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}

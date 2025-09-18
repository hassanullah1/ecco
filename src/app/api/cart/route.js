import { NextResponse } from "next/server";
import { PrismaClient } from "../../../generated/prisma";

const prisma = new PrismaClient();

// GET CART ITEMS (user-specific)
export async function GET(req) {
  try {
    // Example: get userId from query or auth context
    const { searchParams } = new URL(req.url);
    const userId = Number(searchParams.get("userId")); // e.g. /api/cart?userId=1

    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId" },
        { status: 400 }
      );
    }

    const cart = await prisma.carts.findMany({
      where: { user_id: userId },
      include: {
        products: {
          include: {
            product_images: true,
            product_reviews: true,
            categories: true,
          },
        },
      },
    });

    return NextResponse.json(cart);
  } catch (err) {
    console.error("GET cart error:", err);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

// DELETE CART ITEM
export async function DELETE(req) {
  try {
    const { cartId } = await req.json();
    await prisma.carts.delete({
      where: { cart_id: Number(cartId) },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE cart error:", err);
    return NextResponse.json(
      { error: "Failed to delete cart" },
      { status: 500 }
    );
  }
}

// ADD / UPDATE CART
export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, productId, quantity } = body;

    if (!userId || !productId) {
      return NextResponse.json(
        { error: "Missing userId or productId" },
        { status: 400 }
      );
    }

    const existingCartItem = await prisma.carts.findFirst({
      where: { user_id: userId, product_id: productId },
    });

    let cartItem;
    if (existingCartItem) {
      cartItem = await prisma.carts.update({
        where: { cart_id: existingCartItem.cart_id },
        data: { quantity: existingCartItem.quantity + (quantity || 1) },
      });
    } else {
      cartItem = await prisma.carts.create({
        data: {
          user_id: userId,
          product_id: productId,
          quantity: quantity || 1,
        },
      });
    }

    return NextResponse.json(cartItem, { status: 201 });
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

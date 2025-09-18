// app/api/favorites/route.js
import { NextResponse } from "next/server";
import prisma from "../prisma/client";

// Add to favorites
export async function POST(req) {
  try {
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return NextResponse.json({ error: "Missing userId or productId" }, { status: 400 });
    }

    // Check if already exists
    const existing = await prisma.favoriteProduct.findFirst({
      where: { userId, productId },
    });

    if (existing) {
      return NextResponse.json(existing, { status: 200 }); // already in favorites
    }

    const favorite = await prisma.favoriteProduct.create({
      data: { userId, productId },
    });

    return NextResponse.json(favorite, { status: 201 });
  } catch (err) {
    console.error("Favorite add error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// Remove from favorites
export async function DELETE(req) {
  try {
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return NextResponse.json({ error: "Missing userId or productId" }, { status: 400 });
    }

    await prisma.favoriteProduct.deleteMany({
      where: { userId, productId },
    });

    return NextResponse.json({ message: "Removed from favorites" }, { status: 200 });
  } catch (err) {
    console.error("Favorite delete error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// /app/api/categories/route.js
import { PrismaClient } from "../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(req) {
  try {
    const categories = await prisma.categories.findMany({
      where: { parent_category_id: null },
      include: {
        other_categories: true,
      },
    });

    const formattedCategories = categories.map((cat) => ({
      id: cat.category_id,
      title: cat.name,
      icon: getIconForCategory(cat.name),
      items: cat.other_categories.map((child) => ({
        id: child.category_id,
        title: child.name,
        icon: getIconForCategory(child.name), // optional
      })),
    }));

    return new Response(JSON.stringify(formattedCategories), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return new Response(JSON.stringify([]), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

function getIconForCategory(name) {
  switch (name.toLowerCase()) {
    case "vegetables":
      return "ph-carrot";
    case "fruits":
      return "ph-apple";
    case "juices":
      return "ph-wine";
    case "snacks":
      return "ph-cookie";
    case "organic foods":
      return "ph-leaf";
    case "grocery":
      return "ph-basket";
    default:
      return "ph-cube";
  }
}

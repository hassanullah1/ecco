// app/api/users/route.js
import { PrismaClient } from "../../../generated/prisma";

const prisma = new PrismaClient();

export async function GET(req) {
  const users = await prisma.users.findMany(); // your table name
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req) {
  const body = await req.json();
  const { name, email } = body;

  const newUser = await prisma.users.create({
    data: { name, email },
  });

  return new Response(JSON.stringify(newUser), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}

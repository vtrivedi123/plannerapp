import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const categories =
      await sql`SELECT * FROM categories WHERE user_id = ${session.user.id} ORDER BY created_at DESC`;
    return Response.json(categories);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to fetch categories" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name } = await request.json();
    if (!name) return Response.json({ error: "Missing name" }, { status: 400 });

    const [newCategory] = await sql`
      INSERT INTO categories (user_id, name)
      VALUES (${session.user.id}, ${name})
      RETURNING *
    `;
    return Response.json(newCategory);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to create category" },
      { status: 500 },
    );
  }
}

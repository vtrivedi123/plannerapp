import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const notes =
      await sql`SELECT * FROM notes WHERE user_id = ${session.user.id} ORDER BY updated_at DESC`;
    return Response.json(notes);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to fetch notes" }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { title, content } = await request.json();
    if (!title)
      return Response.json({ error: "Missing title" }, { status: 400 });

    const [newNote] = await sql`
      INSERT INTO notes (user_id, title, content)
      VALUES (${session.user.id}, ${title}, ${content || ""})
      RETURNING *
    `;
    return Response.json(newNote);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to create note" }, { status: 500 });
  }
}

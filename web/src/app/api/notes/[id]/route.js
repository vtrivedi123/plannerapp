import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function PATCH(request, { params }) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = params;
    const { title, content } = await request.json();

    const [updatedNote] = await sql`
      UPDATE notes 
      SET title = ${title}, content = ${content}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ${id} AND user_id = ${session.user.id} 
      RETURNING *
    `;
    return Response.json(updatedNote);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to update note" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = params;
    await sql`DELETE FROM notes WHERE id = ${id} AND user_id = ${session.user.id}`;
    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to delete note" }, { status: 500 });
  }
}

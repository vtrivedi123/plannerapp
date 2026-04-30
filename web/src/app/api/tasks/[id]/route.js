import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function PATCH(request, { params }) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = params;
    const { status } = await request.json();

    const [updatedTask] = await sql`
      UPDATE tasks 
      SET status = ${status} 
      WHERE id = ${id} AND user_id = ${session.user.id} 
      RETURNING *
    `;
    return Response.json(updatedTask);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to update task" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = params;
    await sql`DELETE FROM tasks WHERE id = ${id} AND user_id = ${session.user.id}`;
    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to delete task" }, { status: 500 });
  }
}

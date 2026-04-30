import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  try {
    let query = `SELECT * FROM tasks WHERE user_id = $1`;
    const params = [session.user.id];

    if (date) {
      query += ` AND due_date = $2`;
      params.push(date);
    }

    query += ` ORDER BY due_date ASC, created_at DESC`;

    const tasks = await sql(query, params);
    return Response.json(tasks);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { title, due_date, type, course_id, category_id, assignment_type } =
      body;

    if (!title || !due_date || !type) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const [newTask] = await sql`
      INSERT INTO tasks (user_id, title, due_date, type, course_id, category_id, assignment_type)
      VALUES (${session.user.id}, ${title}, ${due_date}, ${type}, ${course_id}, ${category_id}, ${assignment_type})
      RETURNING *
    `;
    return Response.json(newTask);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to create task" }, { status: 500 });
  }
}

import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const courses =
      await sql`SELECT * FROM courses WHERE user_id = ${session.user.id} ORDER BY created_at DESC`;
    return Response.json(courses);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { code, name } = await request.json();
    if (!code || !name)
      return Response.json({ error: "Missing fields" }, { status: 400 });

    const [newCourse] = await sql`
      INSERT INTO courses (user_id, code, name)
      VALUES (${session.user.id}, ${code}, ${name})
      RETURNING *
    `;
    return Response.json(newCourse);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to create course" }, { status: 500 });
  }
}

import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Task } from "@/lib/tasks";
import { TaskList } from "./task-list";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, priority, due_on, done, created_at")
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  return (
    <div>
      <div className="page-header">
        <h1>Tasks</h1>
      </div>
      {error ? (
        <p className="form-error">Could not load tasks. Please refresh the page.</p>
      ) : (
        <TaskList tasks={(data ?? []) as Task[]} />
      )}
    </div>
  );
}

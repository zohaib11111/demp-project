"use client";

import { useRef, useState, useTransition } from "react";
import { FieldError, FormError } from "@/components/fields";
import type { ActionResult } from "@/lib/form";
import { useFormSubmit } from "@/lib/use-form-submit";
import { PRIORITIES, PRIORITY_LABELS, type Priority, type Task } from "@/lib/tasks";
import { createTask, deleteTask, setTaskDone, updateTask } from "./actions";

type StatusFilter = "all" | "active" | "done";

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "All",
  active: "Active",
  done: "Done",
};

export function TaskList({ tasks }: { tasks: Task[] }) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<Priority | "all">("all");

  const visible = tasks.filter((t) => {
    if (status === "active" && t.done) return false;
    if (status === "done" && !t.done) return false;
    if (priority !== "all" && t.priority !== priority) return false;
    return true;
  });
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div>
      <AddTaskForm />

      <div className="card">
        <div className="card-header">
          <div role="group" aria-label="Status filter" className="segmented">
            {(["all", "active", "done"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={status === value}
                onClick={() => setStatus(value)}
              >
                {STATUS_LABELS[value]}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="priority-filter" className="muted text-[13px] font-medium">
              Priority
            </label>
            <select
              id="priority-filter"
              className="input h-[30px] w-auto"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority | "all")}
            >
              <option value="all">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {tasks.length === 0 ? (
          <p className="empty-state">No tasks yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-14">Done</th>
                  <th>Title</th>
                  <th className="w-28">Priority</th>
                  <th className="w-36">Due date</th>
                  <th className="w-44"></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((task) => (
                  <TaskRow key={task.id} task={task} />
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-state">
                      No tasks match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="card-footer" data-testid="task-counter">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}, {doneCount} done
        </div>
      </div>
    </div>
  );
}

function AddTaskForm() {
  const { result, pending, onSubmit } = useFormSubmit(createTask, { resetOnSuccess: true });
  const errors = result?.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} noValidate className="card mb-6">
      <div className="card-header">
        <h2>Add task</h2>
      </div>
      <div className="card-body">
        <FormError message={result?.error} />
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-52 flex-1">
            <label htmlFor="new-title" className="label">
              Title
            </label>
            <input
              id="new-title"
              name="title"
              className="input"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "new-title-error" : undefined}
            />
            <FieldError id="new-title-error" message={errors.title} />
          </div>
          <div className="w-32">
            <label htmlFor="new-priority" className="label">
              Priority
            </label>
            <select id="new-priority" name="priority" className="input" defaultValue="medium">
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
            <FieldError id="new-priority-error" message={errors.priority} />
          </div>
          <div className="w-44">
            <label htmlFor="new-due" className="label">
              Due date <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <input
              id="new-due"
              name="due_on"
              type="date"
              className="input"
              aria-invalid={errors.due_on ? true : undefined}
            />
            <FieldError id="new-due-error" message={errors.due_on} />
          </div>
          <div className="pt-[22px]">
            <button type="submit" className="btn btn-primary" disabled={pending}>
              Add task
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`badge badge-${priority}`}>{PRIORITY_LABELS[priority]}</span>;
}

type Mode = "view" | "edit" | "confirm-delete";

function TaskRow({ task }: { task: Task }) {
  const [mode, setMode] = useState<Mode>("view");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [dueOn, setDueOn] = useState(task.due_on ?? "");
  const titleRef = useRef<HTMLInputElement>(null);

  function run(action: () => Promise<ActionResult>, onOk?: () => void) {
    startTransition(async () => {
      const next = await action();
      startTransition(() => {
        setResult(next);
        if (next.ok) onOk?.();
      });
    });
  }

  function startEdit() {
    setTitle(task.title);
    setPriority(task.priority);
    setDueOn(task.due_on ?? "");
    setResult(null);
    setMode("edit");
    setTimeout(() => titleRef.current?.focus(), 0);
  }

  function save() {
    const fd = new FormData();
    fd.set("id", task.id);
    fd.set("title", title);
    fd.set("priority", priority);
    fd.set("due_on", dueOn);
    run(() => updateTask(fd), () => setMode("view"));
  }

  function cancel() {
    setResult(null);
    setMode("view");
  }

  const errors = result?.fieldErrors ?? {};

  if (mode === "edit") {
    return (
      <tr data-testid="task-row" className="bg-blue-50/40">
        <td>
          <input type="checkbox" checked={task.done} disabled aria-label="Done" />
        </td>
        <td>
          <input
            ref={titleRef}
            className="input"
            aria-label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") cancel();
            }}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? `title-error-${task.id}` : undefined}
          />
          <FieldError id={`title-error-${task.id}`} message={errors.title} />
          <FieldError id={`form-error-${task.id}`} message={result?.error} />
        </td>
        <td>
          <select
            className="input"
            aria-label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
        </td>
        <td>
          <input
            type="date"
            className="input"
            aria-label="Due date"
            value={dueOn}
            onChange={(e) => setDueOn(e.target.value)}
          />
          <FieldError id={`due-error-${task.id}`} message={errors.due_on} />
        </td>
        <td>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-small btn-primary" onClick={save} disabled={pending}>
              Save
            </button>
            <button type="button" className="btn btn-small" onClick={cancel} disabled={pending}>
              Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr data-testid="task-row">
      <td>
        <input
          type="checkbox"
          checked={task.done}
          disabled={pending}
          aria-label={`Mark "${task.title}" as done`}
          onChange={(e) => {
            const done = e.target.checked;
            run(() => setTaskDone(task.id, done));
          }}
        />
      </td>
      <td>
        <span className={task.done ? "text-gray-400 line-through" : "font-medium text-gray-900"}>
          {task.title}
        </span>
        <FieldError id={`row-error-${task.id}`} message={result?.ok ? undefined : result?.error} />
      </td>
      <td>
        <PriorityBadge priority={task.priority} />
      </td>
      <td className={task.due_on ? "tabular-nums" : "text-gray-400"}>{task.due_on ?? "-"}</td>
      <td>
        {mode === "confirm-delete" ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="text-[13px] text-red-700">Delete?</span>
            <button
              type="button"
              className="btn btn-small btn-danger-solid"
              disabled={pending}
              onClick={() => run(() => deleteTask(task.id))}
            >
              Delete
            </button>
            <button
              type="button"
              className="btn btn-small"
              disabled={pending}
              onClick={() => setMode("view")}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-small" onClick={startEdit} disabled={pending}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn-small btn-danger"
              onClick={() => {
                setResult(null);
                setMode("confirm-delete");
              }}
              disabled={pending}
            >
              Delete
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

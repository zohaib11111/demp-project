export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const TITLE_MAX = 100;

export type Task = {
  id: string;
  title: string;
  priority: Priority;
  due_on: string | null;
  done: boolean;
  created_at: string;
};

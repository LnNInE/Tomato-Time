export interface ActionSuccess<T = void> {
  success: true;
  data?: T;
}

export interface ActionError {
  success: false;
  error: string;
}

export type ActionResult<T = void> = ActionSuccess<T> | ActionError;

export interface TodoInfo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface TodosListData {
  success: true;
  count: number;
  todos: TodoInfo[];
  message?: string;
}

export type NotificationType = "reminder" | "analysis" | "report" | "encouragement" | "system" | "follow" | "like" | "comment" | "reply";

export interface NotificationInfo {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  read: boolean;
  actionUrl: string | null;
  createdAt: string;
}

export type InlineEditAction = "enter" | "blur" | "escape";

export function resolveInlineEditAction(action: InlineEditAction): "save" | "cancel" {
  return action === "escape" ? "cancel" : "save";
}

export function shouldCommitInlineEdit(next: string, previous: string): boolean {
  return next.trim() !== previous.trim();
}

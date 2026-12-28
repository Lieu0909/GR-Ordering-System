export function todayIso(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function compactDate(isoDate: string): string {
  return isoDate.replaceAll("-", "");
}

export function nowTime(date = new Date()): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatDisplayDate(isoDate: string): string {
  return isoDate;
}

export function formatDisplayTime(time: string): string {
  return time.slice(0, 5);
}

export function comparePickup(aDate: string, aTime: string, bDate: string, bTime: string): number {
  return `${aDate}T${aTime}`.localeCompare(`${bDate}T${bTime}`);
}

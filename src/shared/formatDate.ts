export function formatDate(date: string, bangla: boolean) {
  const parsed = new Date(date + "T00:00:00Z");
  return Number.isNaN(parsed.valueOf())
    ? date
    : new Intl.DateTimeFormat(bangla ? "bn-BD" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(parsed);
}

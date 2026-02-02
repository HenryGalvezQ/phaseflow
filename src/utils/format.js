export function formatDate(dateString) {
  if (!dateString) return "";
  return new Intl.DateTimeFormat("es-PE").format(new Date(dateString));
}

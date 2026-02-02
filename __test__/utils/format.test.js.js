export function formatDate(dateString) {
  if (!dateString) return ''

  const [year, month, day] = dateString.split('-')

  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
}

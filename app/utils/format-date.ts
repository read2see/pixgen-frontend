const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short'
})

export function formatDateTime(value: string | null | undefined, fallback = 'Unknown') {
  if (!value) {
    return fallback
  }

  const date = new Date(value)

  if (!Number.isFinite(date.getTime())) {
    return fallback
  }

  return dateTimeFormatter.format(date)
}

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export function exportCsv(filename, rows, columns) {
  const header = columns.map((column) => `"${column.label}"`).join(',')
  const body = rows
    .map((row) =>
      columns
        .map((column) => {
          const value = typeof column.value === 'function' ? column.value(row) : row[column.key]
          const safe = value === null || value === undefined ? '' : String(value)
          return `"${safe.replace(/"/g, '""')}"`
        })
        .join(','),
    )
    .join('\n')
  const blob = new Blob([`\uFEFF${header}\n${body}`], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, filename)
}

export function exportJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  downloadBlob(blob, filename)
}

export function printPage() {
  window.print()
}

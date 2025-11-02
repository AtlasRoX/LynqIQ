// lib/utils/csv-export.ts
export function exportToCSV<T extends Record<string, any>>(
  filename: string,
  data: T[]
) {
  if (data.length === 0) {
    console.warn("No data to export.")
    return
  }

  const headers = Object.keys(data[0])
  const csvRows = []

  // Add headers
  csvRows.push(headers.join(','))

  // Add data rows
  for (const row of data) {
    const values = headers.map((header) => {
      const value = row[header]
      // Handle potential commas or newlines in data
      if (typeof value === "string" && (value.includes(",") || value.includes("\n"))) {
        return `"${value.replace(/"/g, '""')}"` // Escape double quotes and wrap in quotes
      }
      return value
    })
    csvRows.push(values.join(','))
  }

  const csvString = csvRows.join("\n")
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    link.setAttribute("href", URL.createObjectURL(blob))
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } else {
    alert("Your browser does not support downloading files directly. Please copy the data manually.")
  }
}

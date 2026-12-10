export const editorials = [
  {
    title: "The New Vanguard of Minimalist Architecture",
    author: "Elena Rostova",
    published: "2025-10-12",
    views: 45200,
    seconds: 255,
    shares: 524,
  },
  {
    title: "Autumn Sartorial Code: Deconstructed Classics",
    author: "Julian Vance",
    published: "2025-10-05",
    views: 38900,
    seconds: 222,
    shares: 701,
  },
  {
    title: "Interview: Director Sofia Coppola on The Aesthetics of Isolation",
    author: "Marcus Trent",
    published: "2025-09-28",
    views: 31400,
    seconds: 380,
    shares: 348,
  },
  {
    title: "Sourcing Ceramics from Kyoto's Oldest Kilns",
    author: "Sarah Lin",
    published: "2025-10-18",
    views: 22100,
    seconds: 175,
    shares: 802,
  },
  {
    title: "Field Notes from Copenhagen Design Week",
    author: "Noah Bennett",
    published: "2025-10-21",
    views: 19700,
    seconds: 198,
    shares: 281,
  },
  {
    title: "A Studio Visit with Milan's Most Elusive Lighting Designer",
    author: "Claire Duval",
    published: "2025-10-09",
    views: 17400,
    seconds: 242,
    shares: 410,
  },
  {
    title: "Collecting the New Avant-Garde in Contemporary Furniture",
    author: "Tommy Rhodes",
    published: "2025-09-30",
    views: 15900,
    seconds: 216,
    shares: 256,
  },
  {
    title: "Inside Lisbon's Quiet Culinary Renaissance",
    author: "Amara Iqbal",
    published: "2025-10-14",
    views: 14200,
    seconds: 308,
    shares: 493,
  },
  {
    title: "Why Slow Interiors Are Defining the Next Luxury Wave",
    author: "Henry Vale",
    published: "2025-10-03",
    views: 12700,
    seconds: 191,
    shares: 193,
  },
  {
    title: "The Return of Print: Independent Magazine Covers to Watch",
    author: "Mina Okafor",
    published: "2025-09-26",
    views: 11300,
    seconds: 169,
    shares: 307,
  },
]

export function readTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

const reportRanges: Record<string, [string, string]> = {
  "last-7-days": ["2025-10-15", "2025-10-21"],
  "last-30-days": ["2025-09-22", "2025-10-21"],
  "this-month": ["2025-10-01", "2025-10-31"],
  "last-month": ["2025-09-01", "2025-09-30"],
}

export function exportEditorialReport(range: string) {
  const [start, end] = reportRanges[range]
  const rows = editorials.filter(
    (row) => row.published >= start && row.published <= end
  )
  const csv = [
    ["Published", "Title", "Author", "Page views", "Read time", "Shares"],
    ...rows.map((row) => [
      row.published,
      row.title,
      row.author,
      row.views,
      readTime(row.seconds),
      row.shares,
    ]),
  ]
    .map((row) =>
      row
        .map((cell) => '"' + String(cell).replaceAll('"', '""') + '"')
        .join(",")
    )
    .join("\r\n")
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" })
  )
  const link = document.createElement("a")
  link.href = url
  link.download = `editorial-report-${start}-to-${end}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

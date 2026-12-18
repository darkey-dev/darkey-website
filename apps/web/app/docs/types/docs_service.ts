export type DocHeading = {
  id: string
  text: string
  depth: 2 | 3
}

export type DocLink = {
  slug: string
  title: string
}

export type DocSection = {
  key: string
  pages: DocLink[]
}

export type DocPage = {
  slug: string
  title: string
  description: string
  html: string
  headings: DocHeading[]
  prev: DocLink | null
  next: DocLink | null
}

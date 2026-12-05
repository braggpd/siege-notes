/// <reference types="vite/client" />

// Markdown is imported as plain text and parsed by parseMarkdown.ts.
declare module '*.md?raw' {
  const content: string
  export default content
}

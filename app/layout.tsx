export const metadata = { title:'Photographer Prompt Builder', description:'Create persona-based prompts for Google Imagen 4 Ultra from a reference photo.' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="bg-neutral-50">{children}</body></html>)
}
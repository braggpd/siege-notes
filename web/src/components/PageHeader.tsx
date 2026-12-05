interface Props {
  title: string
  intro: string
}

export default function PageHeader({ title, intro }: Props) {
  return (
    <header className="mb-6 max-w-3xl">
      <h1 className="font-display text-3xl text-paper-50 sm:text-4xl">{title}</h1>
      <p className="mt-2 text-paper-300">{intro}</p>
    </header>
  )
}

import type { ReactNode } from 'react'

type PageLayoutProps = {
  title: string
  description: string
  children?: ReactNode
}

export function PageLayout({ title, description, children }: PageLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground text-sm">{description}</p>
      </header>
      {children}
    </div>
  )
}

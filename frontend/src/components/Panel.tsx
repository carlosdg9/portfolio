import type { ReactNode } from 'react'

export function Panel({
  id,
  className = '',
  children,
}: {
  id?: string
  className?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-20 overflow-hidden rounded-2xl border border-line bg-background shadow-2xs ${className}`}
    >
      {children}
    </section>
  )
}

export function PanelHeader({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <header className={`border-b border-line px-5 py-4 ${className}`}>{children}</header>
}

export function PanelTitle({
  children,
  sup,
}: {
  children: ReactNode
  sup?: number | string
}) {
  return (
    <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
      {children}
      {sup !== undefined && (
        <sup className="ml-1.5 align-super font-mono text-xs font-medium text-muted-foreground">
          {sup}
        </sup>
      )}
    </h2>
  )
}

export function PanelContent({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <div className={`p-5 ${className}`}>{children}</div>
}

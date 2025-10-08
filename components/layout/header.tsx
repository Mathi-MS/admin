"use client"

export function Header() {
  return (
    <header className="flex items-center justify-between border-b bg-card px-4 py-3">
      <h1 className="text-lg font-semibold text-balance">Dashboard</h1>
      <div className="text-sm text-muted-foreground">Welcome back</div>
    </header>
  )
}

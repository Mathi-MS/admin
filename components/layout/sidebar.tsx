"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import React from "react"

const links = [
  { href: "/careers", label: "Careers" },
  { href: "/organization", label: "Organization" },
  { href: "/products", label: "Products" },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams() // read current tab for highlighting

  const { logout } = useAuth()

  const isOnOrganization = pathname === "/organization"
  const [orgOpen, setOrgOpen] = React.useState<boolean>(isOnOrganization)

  function handleLogout() {
    logout()
    router.replace("/login")
  }

  const activeTab = isOnOrganization ? searchParams.get("tab") || "media" : null

  return (
    <aside className="flex h-full flex-col border-r bg-sidebar p-4">
      <div className="mb-6">
        <Link href="/careers" className="block">
          <span className="font-semibold">Admin Panel</span>
        </Link>
        <p className="text-xs text-muted-foreground">Manage content</p>
      </div>
      <nav className="flex-1 space-y-1">
        <Link
          href="/careers"
          className={cn(
            "block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent",
            pathname === "/careers" ? "bg-sidebar-accent font-medium" : "text-foreground",
          )}
        >
          Careers
        </Link>

        <div className="rounded-md">
          <button
            type="button"
            onClick={() => setOrgOpen((v) => !v)}
            aria-expanded={orgOpen}
            aria-controls="org-subnav"
            className={cn(
              "w-full rounded-md px-3 py-2 text-left text-sm hover:bg-sidebar-accent",
              isOnOrganization ? "bg-sidebar-accent font-medium" : "text-foreground",
            )}
          >
            Organization
          </button>
          {orgOpen && (
            <div id="org-subnav" className="mt-1 ml-2 space-y-1 border-l pl-3">
              <Link
                href="/organization?tab=media"
                className={cn(
                  "block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent",
                  isOnOrganization && activeTab === "media" ? "bg-sidebar-accent font-medium" : "text-foreground",
                )}
              >
                Media
              </Link>
              <Link
                href="/organization?tab=blog"
                className={cn(
                  "block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent",
                  isOnOrganization && activeTab === "blog" ? "bg-sidebar-accent font-medium" : "text-foreground",
                )}
              >
                Blog
              </Link>
              <Link
                href="/organization?tab=award"
                className={cn(
                  "block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent",
                  isOnOrganization && activeTab === "award" ? "bg-sidebar-accent font-medium" : "text-foreground",
                )}
              >
                Award
              </Link>
            </div>
          )}
        </div>

        <Link
          href="/products"
          className={cn(
            "block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent",
            pathname === "/products" ? "bg-sidebar-accent font-medium" : "text-foreground",
          )}
        >
          Products
        </Link>
      </nav>
      <div className="pt-4 border-t">
        <Button variant="destructive" className="w-full" onClick={handleLogout} aria-label="Logout">
          Logout
        </Button>
      </div>
    </aside>
  )
}

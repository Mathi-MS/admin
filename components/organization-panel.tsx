"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useSearchParams } from "next/navigation"

type OrgSection = "media" | "blog" | "award"

type Award = {
  id: string
  year: string
  title: string
  description: string
  createdAt: string
  image?: string
}

const LS_KEY = "org:awards"

export default function OrganizationPanel() {
  const [section, setSection] = React.useState<OrgSection>("media")
  const [awards, setAwards] = React.useState<Award[]>([])
  const [open, setOpen] = React.useState(false)

  const [imageDataUrl, setImageDataUrl] = React.useState<string | undefined>(undefined)

  const [year, setYear] = React.useState<string>(String(new Date().getFullYear()))
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")

  const searchParams = useSearchParams()

  React.useEffect(() => {
    const tab = searchParams?.get("tab")
    if (tab === "media" || tab === "blog" || tab === "award") {
      setSection(tab)
    }
  }, [searchParams])

  React.useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(LS_KEY) : null
      if (raw) {
        const parsed = JSON.parse(raw) as Award[]
        if (Array.isArray(parsed)) setAwards(parsed)
      }
    } catch (err) {
      console.error("[v0] Failed to parse awards from localStorage:", err)
    }
  }, [])

  const persistAwards = React.useCallback((next: Award[]) => {
    setAwards(next)
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LS_KEY, JSON.stringify(next))
      }
    } catch (err) {
      console.error("[v0] Failed to persist awards:", err)
    }
  }, [])

  const sortedAwards = React.useMemo(() => {
    return [...awards].sort((a, b) => {
      if (a.year !== b.year) return Number(b.year) - Number(a.year)
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [awards])

  function resetForm() {
    setYear(String(new Date().getFullYear()))
    setTitle("")
    setDescription("")
    setImageDataUrl(undefined)
  }

  function handlePickImage(file?: File) {
    if (!file) {
      setImageDataUrl(undefined)
      return
    }
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.")
      return
    }
    if (file.size > 2_000_000) {
      alert("Image is too large. Please choose an image under 2MB.")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setImageDataUrl(typeof reader.result === "string" ? reader.result : undefined)
    }
    reader.readAsDataURL(file)
  }

  function handleAddAward() {
    const yearOk = /^\d{4}$/.test(year.trim())
    const titleOk = title.trim().length > 0
    const descOk = description.trim().length > 0
    const imgOk = !!imageDataUrl
    if (!yearOk || !titleOk || !descOk || !imgOk) {
      alert("Please add an Image and enter a 4-digit Year, a Title, and a Description.")
      return
    }

    const newAward: Award = {
      id: `${Date.now()}`,
      year: year.trim(),
      title: title.trim(),
      description: description.trim(),
      createdAt: new Date().toISOString(),
      image: imageDataUrl,
    }
    persistAwards([newAward, ...awards])
    setOpen(false)
    resetForm()
  }

  function handleDeleteAward(id: string) {
    const next = awards.filter((a) => a.id !== id)
    persistAwards(next)
  }

  const sectionLabel = {
    media: "Media",
    blog: "Blog",
    award: "Award",
  }[section]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Section</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-36 justify-between bg-transparent">
                {sectionLabel}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40">
              <DropdownMenuItem onClick={() => setSection("media")}>Media</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSection("blog")}>Blog</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSection("award")}>Award</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {section === "award" && (
          <Dialog
            open={open}
            onOpenChange={(v) => {
              setOpen(v)
              if (!v) resetForm()
            }}
          >
            <DialogTrigger asChild>
              <Button>Add Award</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Award</DialogTitle>
                <DialogDescription>Provide the year, title, and a short description.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="grid gap-2">
                  <Label htmlFor="award-image">Image</Label>
                  <Input
                    id="award-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePickImage(e.target.files?.[0])}
                  />
                  {imageDataUrl ? (
                    <img
                      src={imageDataUrl || "/placeholder.svg"}
                      alt={title ? `${title} preview` : "Award image preview"}
                      className="mt-2 h-28 w-28 rounded-md object-cover"
                    />
                  ) : (
                    <p className="text-xs text-muted-foreground">PNG/JPG under 2MB.</p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="award-year">Year</Label>
                  <Input
                    id="award-year"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="2025"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="award-title">Title</Label>
                  <Input
                    id="award-title"
                    placeholder="Best Startup Award"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="award-description">Description</Label>
                  <Textarea
                    id="award-description"
                    placeholder="Brief details about the award..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-28"
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleAddAward}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {section === "award" ? (
        <div className="grid gap-4">
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-pretty">Awards</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {sortedAwards.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No awards yet. Click “Add Award” to create your first entry.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {sortedAwards.map((a) => (
                    <div key={a.id} className="rounded-lg border bg-card p-4">
                      <div className="mb-3 flex items-center gap-3">
                        {a.image ? (
                          <img
                            src={a.image || "/placeholder.svg"}
                            alt={a.title ? `${a.title} image` : "Award image"}
                            className="h-14 w-14 rounded-md object-cover"
                          />
                        ) : (
                          <div className="h-14 w-14 rounded-md border bg-muted" aria-hidden />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{a.year}</span>
                            <span className="text-sm text-muted-foreground">•</span>
                            <span className="text-sm">{a.title}</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteAward(a.id)}
                          aria-label={`Delete ${a.title}`}
                        >
                          Delete
                        </Button>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">{a.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="rounded-lg border p-6">
          <p className="text-sm text-muted-foreground">
            {section === "media" ? "Media section coming soon." : "Blog section coming soon."}
          </p>
        </div>
      )}
    </div>
  )
}

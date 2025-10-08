"use client"

import type React from "react"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

type Banner = {
  title: string
  description: string
  buttonLink: string
  image?: string // dataURL
  logo?: string // dataURL
}

type ProductItem = {
  id: string
  title: string
  description: string
  ingredients: string
  buttonLink: string
  images: string[] // dataURLs
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function extractIframeSrc(input: string): string {
  // Accept either a raw iframe string with src="..." or a direct URL
  const match = input.match(/src=["']([^"']+)["']/i)
  if (match?.[1]) return match[1]
  return input.trim()
}

export default function ProductsPage() {
  // Banner state
  const [banner, setBanner] = useState<Banner>({
    title: "",
    description: "",
    buttonLink: "",
  })

  // Product showcase state
  const [products, setProducts] = useState<ProductItem[]>([])

  // Video embeds
  const [youtubeIframes, setYoutubeIframes] = useState<string[]>([])
  const [instagramIframes, setInstagramIframes] = useState<string[]>([])

  const gridCols = "grid grid-cols-1 md:grid-cols-2 gap-4"

  // Banner handlers
  async function handleBannerImage(e: React.ChangeEvent<HTMLInputElement>, key: "image" | "logo") {
    const file = e.target.files?.[0]
    if (!file) return
    const dataUrl = await fileToDataUrl(file)
    setBanner((prev) => ({ ...prev, [key]: dataUrl }))
  }

  // Product handlers
  function addNewProduct() {
    setProducts((prev) => [
      {
        id: crypto.randomUUID(),
        title: "",
        description: "",
        ingredients: "",
        buttonLink: "",
        images: [],
      },
      ...prev,
    ])
  }

  function updateProduct(id: string, patch: Partial<ProductItem>) {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  function removeProduct(id: string) {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  async function addProductImages(id: string, files: FileList | null) {
    if (!files || files.length === 0) return
    const urls = await Promise.all(Array.from(files).map(fileToDataUrl))
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, images: [...p.images, ...urls] } : p)))
  }

  function removeProductImage(id: string, index: number) {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, images: p.images.filter((_, i) => i !== index) } : p)))
  }

  function addYoutubeLink() {
    setYoutubeIframes((prev) => ["", ...prev])
  }

  function updateYoutubeLink(index: number, value: string) {
    setYoutubeIframes((prev) => prev.map((v, i) => (i === index ? value : v)))
  }

  function removeYoutubeLink(index: number) {
    setYoutubeIframes((prev) => prev.filter((_, i) => i !== index))
  }

  function addInstagramLink() {
    setInstagramIframes((prev) => ["", ...prev])
  }

  function updateInstagramLink(index: number, value: string) {
    setInstagramIframes((prev) => prev.map((v, i) => (i === index ? value : v)))
  }

  function removeInstagramLink(index: number) {
    setInstagramIframes((prev) => prev.filter((_, i) => i !== index))
  }

  const youtubeSrcs = useMemo(() => youtubeIframes.map(extractIframeSrc).filter(Boolean), [youtubeIframes])
  const instagramSrcs = useMemo(() => instagramIframes.map(extractIframeSrc).filter(Boolean), [instagramIframes])

  return (
    <div className="grid gap-6">
      {/* Banner Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Banner</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={gridCols}>
            <div className="grid gap-2">
              <Label htmlFor="banner-title">Title</Label>
              <Input
                id="banner-title"
                value={banner.title}
                onChange={(e) => setBanner((b) => ({ ...b, title: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="banner-button">Button Link</Label>
              <Input
                id="banner-button"
                value={banner.buttonLink}
                onChange={(e) => setBanner((b) => ({ ...b, buttonLink: e.target.value }))}
                placeholder="https://example.com"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="banner-description">Description</Label>
            <Textarea
              id="banner-description"
              className="min-h-24"
              value={banner.description}
              onChange={(e) => setBanner((b) => ({ ...b, description: e.target.value }))}
            />
          </div>
          <div className={gridCols}>
            <div className="grid gap-2">
              <Label htmlFor="banner-image">Banner Image</Label>
              <Input id="banner-image" type="file" accept="image/*" onChange={(e) => handleBannerImage(e, "image")} />
              {banner.image ? (
                <img
                  src={banner.image || "/placeholder.svg"}
                  alt="Banner preview"
                  className="mt-2 aspect-video w-full rounded-md border object-cover"
                />
              ) : null}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="banner-logo">Logo</Label>
              <Input id="banner-logo" type="file" accept="image/*" onChange={(e) => handleBannerImage(e, "logo")} />
              {banner.logo ? (
                <img
                  src={banner.logo || "/placeholder.svg"}
                  alt="Logo preview"
                  className="mt-2 h-16 w-16 rounded-md border object-contain bg-card"
                />
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Showcase */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-balance">Product Showcase</CardTitle>
          <Button onClick={addNewProduct}>Add New</Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {products.length === 0 ? (
            <p className="text-sm text-muted-foreground">No products yet. Click “Add New” to get started.</p>
          ) : null}

          {products.map((product) => (
            <div key={product.id} className="rounded-md border p-4 space-y-4">
              <div className={gridCols}>
                <div className="grid gap-2">
                  <Label htmlFor={`title-${product.id}`}>Title</Label>
                  <Input
                    id={`title-${product.id}`}
                    value={product.title}
                    onChange={(e) => updateProduct(product.id, { title: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={`link-${product.id}`}>Button Link</Label>
                  <Input
                    id={`link-${product.id}`}
                    value={product.buttonLink}
                    onChange={(e) => updateProduct(product.id, { buttonLink: e.target.value })}
                    placeholder="https://example.com"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`desc-${product.id}`}>Description</Label>
                <Textarea
                  id={`desc-${product.id}`}
                  className="min-h-24"
                  value={product.description}
                  onChange={(e) => updateProduct(product.id, { description: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`ing-${product.id}`}>Ingredients</Label>
                <Textarea
                  id={`ing-${product.id}`}
                  className="min-h-24"
                  value={product.ingredients}
                  onChange={(e) => updateProduct(product.id, { ingredients: e.target.value })}
                  placeholder="List ingredients separated by commas"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`images-${product.id}`}>Images</Label>
                <Input
                  id={`images-${product.id}`}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => addProductImages(product.id, e.target.files)}
                />
                {product.images.length > 0 ? (
                  <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {product.images.map((src, i) => (
                      <div key={`${product.id}-${i}`} className="relative">
                        <img
                          src={src || "/placeholder.svg"}
                          alt={`Product ${i + 1}`}
                          className="aspect-square w-full rounded-md border object-cover"
                        />
                        <div className="mt-2">
                          <Button size="sm" variant="destructive" onClick={() => removeProductImage(product.id, i)}>
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="flex items-center justify-end">
                <Button variant="destructive" onClick={() => removeProduct(product.id)}>
                  Delete Product
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* YouTube Section */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-balance">YouTube Links</CardTitle>
          <Button onClick={addYoutubeLink}>Add Link</Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {youtubeIframes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No YouTube links yet. Click “Add Link” to get started.</p>
          ) : null}

          {youtubeIframes.map((val, i) => (
            <div key={`yt-${i}`} className="rounded-md border p-4 space-y-3">
              <div className="grid gap-2">
                <Label htmlFor={`yt-iframe-${i}`}>Paste iframe code or embed URL</Label>
                <Textarea
                  id={`yt-iframe-${i}`}
                  className="min-h-24"
                  value={val}
                  onChange={(e) => updateYoutubeLink(i, e.target.value)}
                  placeholder={'<iframe src="https://www.youtube.com/embed/VIDEO_ID" ...></iframe>'}
                />
              </div>
              {youtubeSrcs[i] ? (
                <div className="aspect-video w-full overflow-hidden rounded-md border bg-black">
                  <iframe
                    src={youtubeSrcs[i]}
                    title={`YouTube video ${i + 1}`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : null}
              <div className="flex items-center justify-end">
                <Button variant="destructive" size="sm" onClick={() => removeYoutubeLink(i)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Instagram Section */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-balance">Instagram Links</CardTitle>
          <Button onClick={addInstagramLink}>Add Link</Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {instagramIframes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No Instagram links yet. Click “Add Link” to get started.</p>
          ) : null}

          {instagramIframes.map((val, i) => (
            <div key={`ig-${i}`} className="rounded-md border p-4 space-y-3">
              <div className="grid gap-2">
                <Label htmlFor={`ig-iframe-${i}`}>Paste iframe code or embed URL</Label>
                <Textarea
                  id={`ig-iframe-${i}`}
                  className="min-h-24"
                  value={val}
                  onChange={(e) => updateInstagramLink(i, e.target.value)}
                  placeholder={'<iframe src="https://www.instagram.com/reel/..." ...></iframe>'}
                />
              </div>
              {instagramSrcs[i] ? (
                <div className="aspect-video w-full overflow-hidden rounded-md border bg-black">
                  <iframe
                    src={instagramSrcs[i]}
                    title={`Instagram video ${i + 1}`}
                    className="h-full w-full"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : null}
              <div className="flex items-center justify-end">
                <Button variant="destructive" size="sm" onClick={() => removeInstagramLink(i)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

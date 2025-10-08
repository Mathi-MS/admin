"use client"

import type React from "react"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Career = {
  id: string
  role: string
  description: string
  keySkills: string
  type: string
  location: string
  salary: string
  designation: string
}

const emptyCareer: Career = {
  id: "",
  role: "",
  description: "",
  keySkills: "",
  type: "",
  location: "",
  salary: "",
  designation: "",
}

export default function CareersPage() {
  const [careers, setCareers] = useState<Career[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Career>(emptyCareer)

  function resetForm() {
    setForm(emptyCareer)
    setEditingId(null)
  }

  function onAddNew() {
    resetForm()
    setShowForm(true)
  }

  function onEdit(c: Career) {
    setForm(c)
    setEditingId(c.id)
    setShowForm(true)
  }

  function onDelete(id: string) {
    setCareers((prev) => prev.filter((c) => c.id !== id))
    if (editingId === id) {
      resetForm()
      setShowForm(false)
    }
  }

  function onChange<K extends keyof Career>(key: K, value: Career[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editingId) {
      setCareers((prev) => prev.map((c) => (c.id === editingId ? { ...form, id: editingId } : c)))
    } else {
      const id = crypto.randomUUID()
      setCareers((prev) => [{ ...form, id }, ...prev])
    }
    resetForm()
    setShowForm(false)
  }

  const tableHasRows = useMemo(() => careers.length > 0, [careers])

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-balance">Careers</CardTitle>
          <Button onClick={onAddNew}>Add Career</Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {showForm && (
            <form onSubmit={onSubmit} className="grid gap-4 rounded-md border p-4">
              <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" value={form.role} onChange={(e) => onChange("role", e.target.value)} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => onChange("description", e.target.value)}
                  required
                  className="min-h-24"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="skills">Key Skills</Label>
                <Input
                  id="skills"
                  value={form.keySkills}
                  onChange={(e) => onChange("keySkills", e.target.value)}
                  placeholder="e.g., React, Tailwind, TypeScript"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Input
                    id="type"
                    value={form.type}
                    onChange={(e) => onChange("type", e.target.value)}
                    placeholder="Full-time"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={form.location}
                    onChange={(e) => onChange("location", e.target.value)}
                    placeholder="Remote"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="salary">Salary</Label>
                  <Input
                    id="salary"
                    value={form.salary}
                    onChange={(e) => onChange("salary", e.target.value)}
                    placeholder="$80k–$100k"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="designation">Designation</Label>
                <Input
                  id="designation"
                  value={form.designation}
                  onChange={(e) => onChange("designation", e.target.value)}
                  placeholder="Senior Engineer"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button type="submit">{editingId ? "Update" : "Add"}</Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    resetForm()
                    setShowForm(false)
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60">
                <tr>
                  {["Role", "Type", "Location", "Salary", "Designation", "Actions"].map((h) => (
                    <th key={h} className="text-left p-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableHasRows ? (
                  careers.map((c) => (
                    <tr key={c.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">{c.role}</td>
                      <td className="p-3">{c.type}</td>
                      <td className="p-3">{c.location}</td>
                      <td className="p-3">{c.salary}</td>
                      <td className="p-3">{c.designation}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => onEdit(c)}>
                            Edit
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => onDelete(c.id)}>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-muted-foreground">
                      No careers yet. Click “Add Career” to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

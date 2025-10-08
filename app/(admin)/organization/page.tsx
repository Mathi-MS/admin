"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import OrganizationPanel from "@/components/organization-panel"

export default function OrganizationPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Organization</CardTitle>
      </CardHeader>
      <CardContent>
        <OrganizationPanel />
      </CardContent>
    </Card>
  )
}

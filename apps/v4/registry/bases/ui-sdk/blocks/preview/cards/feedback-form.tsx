"use client"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Card, CardContent, CardFooter } from "@/registry/bases/ui-sdk/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/registry/bases/ui-sdk/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/ui-sdk/ui/select"
import { Textarea } from "@/registry/bases/ui-sdk/ui/textarea"

const topics = [
  { value: "ai", label: "AI" },
  {
    value: "accounts-and-access-controls",
    label: "Accounts and Access Controls",
  },
  { value: "billing", label: "Billing" },
  { value: "cdn", label: "CDN (Firewall, Caching)" },
  {
    value: "ci-cd",
    label: "CI/CD (Builds, Deployments, Environment Variables)",
  },
  {
    value: "dashboard-interface",
    label: "Dashboard Interface (Navigation, UI Issues)",
  },
  { value: "domains", label: "Domains" },
  { value: "frameworks", label: "Frameworks" },
  {
    value: "marketplace-and-integrations",
    label: "Marketplace and Integrations",
  },
  {
    value: "observability",
    label: "Observability (Observability, Logs, Monitoring)",
  },
  { value: "storage", label: "Storage" },
]

export function FeedbackForm() {
  return (
    <Card>
      <CardContent>
        <form id="feedback-form">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="topic">Topic</FieldLabel>
              <Select items={topics}>
                <SelectTrigger id="topic" className="w-full">
                  <SelectValue placeholder="Select a topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="feedback">Feedback</FieldLabel>
              <Textarea
                id="feedback"
                placeholder="Your feedback helps us improve..."
              />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Button type="submit" form="feedback-form" className="">
          Submit
        </Button>
      </CardFooter>
    </Card>
  )
}

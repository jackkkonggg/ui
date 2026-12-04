import { WarningCircleIcon as AlertCircleIcon } from "@phosphor-icons/react/ssr"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/bases/ui-sdk/ui/alert"

export default function AlertDestructive() {
  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        Your session has expired. Please log in again.
      </AlertDescription>
    </Alert>
  )
}

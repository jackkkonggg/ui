import { CheckCircleIcon as CheckCircle2Icon } from "@phosphor-icons/react/dist/ssr"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/styles/ui-sdk-vega/ui/alert"

export default function AlertBasic() {
  return (
    <Alert className="max-w-md">
      <CheckCircle2Icon />
      <AlertTitle>Account updated successfully</AlertTitle>
      <AlertDescription>
        Your profile information has been saved. Changes will be reflected
        immediately.
      </AlertDescription>
    </Alert>
  )
}

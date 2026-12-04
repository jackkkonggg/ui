import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Spinner } from "@/registry/bases/ui-sdk/ui/spinner"

export default function ButtonLoading() {
  return (
    <Button size="sm" variant="outline" disabled>
      <Spinner />
      Submit
    </Button>
  )
}

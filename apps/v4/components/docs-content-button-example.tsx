import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight"
import { Button } from "@/vega/ui/button"

export function ButtonExample() {
  return (
    <Button href="#installation" variant="solid">
      Get started <ArrowRight aria-hidden />
    </Button>
  )
}

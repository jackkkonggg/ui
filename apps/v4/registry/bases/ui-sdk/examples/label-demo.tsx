import { Checkbox } from "@/registry/bases/ui-sdk/ui/checkbox"
import { Label } from "@/registry/bases/ui-sdk/ui/label"

export default function LabelDemo() {
  return (
    <div>
      <div className="flex items-center space-x-2">
        <Checkbox id="terms" />
        <Label htmlFor="terms">Accept terms and conditions</Label>
      </div>
    </div>
  )
}

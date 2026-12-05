import { Checkbox } from "@/registry/bases/ui-sdk/ui/checkbox"
import { Label } from "@/registry/bases/ui-sdk/ui/label"

export default function CheckboxDisabled() {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox id="terms2" disabled />
      <Label htmlFor="terms2">Accept terms and conditions</Label>
    </div>
  )
}

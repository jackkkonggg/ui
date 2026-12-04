import { Input } from "@/registry/bases/ui-sdk/ui/input"
import { Label } from "@/registry/bases/ui-sdk/ui/label"

export default function InputFile() {
  return (
    <div className="grid w-full max-w-sm items-center gap-3">
      <Label htmlFor="picture">Picture</Label>
      <Input id="picture" type="file" />
    </div>
  )
}

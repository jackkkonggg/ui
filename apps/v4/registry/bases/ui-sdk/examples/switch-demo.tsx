import { Label } from "@/registry/bases/ui-sdk/ui/label"
import { Switch } from "@/registry/bases/ui-sdk/ui/switch"

export default function SwitchDemo() {
  return (
    <div className="flex items-center space-x-2">
      <Switch id="airplane-mode" />
      <Label htmlFor="airplane-mode">Airplane Mode</Label>
    </div>
  )
}

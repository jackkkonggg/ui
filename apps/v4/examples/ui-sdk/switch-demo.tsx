import { Label } from "@/styles/ui-sdk-vega/ui/label"
import { Switch } from "@/styles/ui-sdk-vega/ui/switch"

export function SwitchDemo() {
  return (
    <div className="flex items-center space-x-2">
      <Switch id="airplane-mode" />
      <Label htmlFor="airplane-mode">Airplane Mode</Label>
    </div>
  )
}

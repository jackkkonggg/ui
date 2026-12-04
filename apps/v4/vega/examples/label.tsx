import { Checkbox, CheckboxIndicator } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { CheckboxMark } from "../ui/checkbox-mark";

export default function LabelDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(20rem, 100%)" }}>
      <Label htmlFor="profile-name">Profile name</Label>
      <Input id="profile-name" defaultValue="Ada" />
      <Label>
        <Checkbox defaultChecked>
          <CheckboxIndicator>
            <CheckboxMark />
          </CheckboxIndicator>
        </Checkbox>
        Kids profile
      </Label>
    </div>
  );
}

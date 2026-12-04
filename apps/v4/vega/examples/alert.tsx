import { Info } from "@phosphor-icons/react/dist/ssr/Info";
import { WarningCircle } from "@phosphor-icons/react/dist/ssr/WarningCircle";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export default function AlertDemo() {
  return (
    <div data-slot="stack" data-part-demo="">
      <Alert>
        <Info aria-hidden="true" />
        <AlertTitle>New episodes every Friday</AlertTitle>
        <AlertDescription>Season 2 releases weekly until 21 March.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <WarningCircle aria-hidden="true" />
        <AlertTitle>Playback stopped</AlertTitle>
        <AlertDescription>Your session expired. Sign in again to keep watching.</AlertDescription>
      </Alert>
    </div>
  );
}

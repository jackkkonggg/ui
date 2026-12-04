import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";

export default function SpinnerDemo() {
  return (
    <div data-slot="row">
      <Spinner aria-label="Loading episodes" />
      <Button disabled>
        <Spinner aria-hidden="true" />
        Saving
      </Button>
    </div>
  );
}

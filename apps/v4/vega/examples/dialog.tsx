import { X } from "@phosphor-icons/react/dist/ssr/X";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger variant="solid">Start watch party</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Start a watch party</DialogTitle>
        <DialogDescription>Anyone with the link can join and watch in sync.</DialogDescription>
        <Field>
          <FieldLabel>Party name</FieldLabel>
          <Input defaultValue="Friday night" />
        </Field>
        <div data-slot="row">
          <DialogClose variant="solid">Start party</DialogClose>
          <DialogClose variant="ghost">Cancel</DialogClose>
        </div>
        <DialogClose aria-label="Close" variant="ghost" iconOnly>
          <X />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

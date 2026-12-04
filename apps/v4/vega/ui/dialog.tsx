import "./vega/foundation.css";
import "./vega/recipes/dialog.css";
import { renderElement, type PartProps } from "@ui-sdk/react/primitive";

export * from "@ui-sdk/react/dialog";
export { DialogBackdrop as DialogOverlay } from "@ui-sdk/react/dialog";
export {
  DialogClose,
  DialogTrigger,
  type DialogCloseProps,
  type DialogTriggerProps,
} from "./vega/parts/dialog";

export function DialogHeader({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "dialog-header", ...props }, render);
}

export function DialogFooter({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "dialog-footer", ...props }, render);
}

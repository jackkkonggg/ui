import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

export default function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger variant="destructive">Clear watch history</AlertDialogTrigger>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogTitle>Clear your watch history?</AlertDialogTitle>
        <AlertDialogDescription>
          Continue Watching and your recommendations reset on every device. This can&apos;t be undone.
        </AlertDialogDescription>
        <div data-slot="row">
          <AlertDialogClose variant="destructive" value="confirm">
            Clear history
          </AlertDialogClose>
          <AlertDialogClose variant="ghost">Cancel</AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

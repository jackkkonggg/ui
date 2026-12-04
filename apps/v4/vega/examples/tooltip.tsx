import { BookmarkSimple } from "@phosphor-icons/react/dist/ssr/BookmarkSimple";
import { ClosedCaptioning } from "@phosphor-icons/react/dist/ssr/ClosedCaptioning";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const actions = [
  { label: "Add to library", Icon: BookmarkSimple },
  { label: "Subtitles", Icon: ClosedCaptioning },
  { label: "Download", Icon: DownloadSimple },
];

export default function TooltipDemo() {
  return (
    <div data-slot="row">
      {actions.map(({ label, Icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger aria-label={label}>
            <Icon />
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

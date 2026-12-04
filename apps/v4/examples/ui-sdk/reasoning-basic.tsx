import { CheckCircleIcon as CircleCheckIcon } from "@phosphor-icons/react/dist/ssr"

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/styles/ui-sdk-vega/ui/trace"

export function ReasoningBasic() {
  return (
    <Trace className="max-w-sm">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <CircleCheckIcon />
            </TraceIcon>
            <TraceTitle>Thought</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="whitespace-pre-wrap">
          The dev script runs next dev with no flags. Nothing in .env or
          package.json sets PORT, so it falls back to 3000.
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

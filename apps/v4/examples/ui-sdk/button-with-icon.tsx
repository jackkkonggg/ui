import {
  GitBranchIcon as IconGitBranch,
  GitForkIcon as IconGitFork,
} from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"

export default function ButtonWithIcon() {
  return (
    <div className="flex gap-2">
      <Button variant="outline">
        <IconGitBranch data-icon="inline-start" /> New Branch
      </Button>
      <Button variant="outline">
        Fork
        <IconGitFork data-icon="inline-end" />
      </Button>
    </div>
  )
}

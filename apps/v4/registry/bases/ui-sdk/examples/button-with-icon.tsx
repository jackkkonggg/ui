import { GitBranchIcon as IconGitBranch } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ButtonWithIcon() {
  return (
    <Button variant="outline" size="sm">
      <IconGitBranch /> New Branch
    </Button>
  )
}

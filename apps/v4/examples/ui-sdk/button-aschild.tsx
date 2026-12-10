import Link from "next/link"

import { Button } from "@/styles/ui-sdk-vega/ui/button"

export default function ButtonAsChild() {
  return (
    <Button render={<Link href="/examples/authentication" />}>Login</Button>
  )
}

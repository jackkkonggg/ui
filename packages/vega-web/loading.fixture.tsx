import React, { useState } from "react"
import { Pending } from "@jackkkonggg/vega-web/reveal"
import { TextLineSkeleton } from "@jackkkonggg/vega-web/skeleton"

export function Loading() {
  const [value, setValue] = useState<number | undefined>()
  return (
    <section style={{ width: "min(100%, 420px)" }}>
      <button onClick={() => setValue(undefined)}>Load</button>
      <button onClick={() => setValue(0)}>Resolve</button>
      <Pending
        value={value}
        fallback={<TextLineSkeleton type="page-title" width="65%" />}
      >
        {(count) => (
          <button
            data-vega-type="page-title"
            onClick={() => setValue(count + 1)}
          >
            {count} results
          </button>
        )}
      </Pending>
      <div id="after">Next row</div>
    </section>
  )
}

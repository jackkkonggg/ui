import { createContext } from "react"

import type { Page } from "./catalog-model"

export const ExampleNavigation = createContext<
  ((page: Page) => void) | undefined
>(undefined)

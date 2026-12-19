import { extendTailwindMerge, type ClassNameValue } from "tailwind-merge"

const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ["artwork"] } },
})

type Resolver<T> = (state: T) => string | undefined

// The SDK accepts state-dependent class names. Resolve them on the primitive
// so its current state participates in the same merge as the static recipe.
export function cn(...classes: ClassNameValue[]): string
export function cn<T>(
  ...classes: (ClassNameValue | Resolver<T>)[]
): string | Resolver<T>
export function cn<T>(...classes: (ClassNameValue | Resolver<T>)[]) {
  const hasResolver = classes.some((value) => typeof value === "function")
  if (hasResolver)
    return (state: T) =>
      twMerge(
        ...classes.map((value) =>
          typeof value === "function" ? value(state) : value
        )
      )
  return twMerge(
    ...classes.filter(
      (value): value is ClassNameValue => typeof value !== "function"
    )
  )
}

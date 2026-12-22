import { getComponent as styled } from "../../__components__"
export function getComponent(base: string, name: string) {
  return base === "ui-sdk" ? styled("ui-sdk-vega", name) : undefined
}

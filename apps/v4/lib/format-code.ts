export function formatCode(code: string, styleName: string) {
  return code
    .replaceAll(`@/styles/${styleName}/ui/`, "@/components/ui/")
    .replaceAll(`@/styles/${styleName}/hooks/`, "@/hooks/")
    .replaceAll(`@/styles/${styleName}/lib/`, "@/lib/")
    .replaceAll("@/styles/ui-sdk-vega/ui-rtl/", "@/components/ui/")
    .replaceAll("@/examples/ui-sdk/ui-rtl/", "@/components/ui/")
    .replaceAll("@/registry/bases/ui-sdk/ui/", "@/components/ui/")
    .replaceAll("@/registry/bases/ui-sdk/hooks/", "@/hooks/")
    .replaceAll("@/registry/bases/ui-sdk/lib/", "@/lib/")
}

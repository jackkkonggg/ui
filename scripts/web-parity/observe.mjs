export function init({ theme, rtl }) {
  localStorage.theme = theme
  if (rtl)
    document.addEventListener(
      "DOMContentLoaded",
      () => (document.documentElement.dir = "rtl")
    )
  window.auditEvents = []
  for (const type of [
    "focusin",
    "focusout",
    "keydown",
    "keyup",
    "click",
    "input",
    "change",
    "pointerdown",
    "pointerup",
  ]) {
    document.addEventListener(
      type,
      (e) =>
        window.auditEvents.push([
          type,
          e.target.localName,
          e.target.getAttribute("data-slot"),
          e.key,
          e.target.value,
        ]),
      true
    )
  }
}

export function inspect() {
  const elements = Array.from(
    document.body.querySelectorAll(
      "*:not(script,style,link,next-route-announcer)"
    )
  )
  const properties =
    "display visibility position z-index overflow overflow-x overflow-y width height min-width min-height max-width max-height box-sizing flex flex-direction align-items justify-content gap padding margin color background-color background-image opacity border border-radius border-top border-right border-left border-bottom box-shadow outline outline-offset clip-path filter backdrop-filter font-family font-size font-weight font-style font-feature-settings font-variation-settings letter-spacing line-height text-align text-decoration white-space text-overflow transform transform-origin translate scale rotate transition animation pointer-events cursor fill stroke stroke-width appearance caret-color accent-color direction".split(
      " "
    )
  const styles = (css) => properties.map((k) => css.getPropertyValue(k))
  return {
    motion: window.auditMotion,
    events: window.auditEvents.splice(0),
    scroll: [scrollX, scrollY],
    focus: elements.indexOf(document.activeElement),
    properties,
    nodes: elements.map((el) => {
      const rect = el.getBoundingClientRect()
      const css = getComputedStyle(el)
      const pseudo = {}
      for (const key of [
        "::before",
        "::after",
        ...(el.hasAttribute("placeholder") ? ["::placeholder"] : []),
      ]) {
        const p = getComputedStyle(el, key)
        if (
          (p.content !== "none" && p.content !== "normal") ||
          key === "::placeholder"
        )
          pseudo[key] = [p.content, ...styles(p)]
      }
      return [
        el.localName,
        el.getAttribute("data-slot"),
        [
          rect.x,
          rect.y,
          rect.width,
          rect.height,
          el.scrollWidth,
          el.scrollHeight,
          el.scrollLeft,
          el.scrollTop,
        ],
        el.matches(":focus-visible"),
        el.matches(":focus-within"),
        el.tabIndex,
        el.type === "hidden" && el.name.startsWith("$ACTION_")
          ? el.value.replace(/"id":"[a-f0-9]{42}"/, '"id":"<build-id>"')
          : el.value,
        el.checked,
        el.selectionStart,
        el.selectionEnd,
        Object.fromEntries(
          el
            .getAttributeNames()
            .filter(
              (k) =>
                k === "role" ||
                k.startsWith("aria-") ||
                k.startsWith("data-") ||
                ["disabled", "inert", "hidden"].includes(k)
            )
            .sort()
            .map((k) => [k, el.getAttribute(k)])
        ),
        Array.from(el.childNodes)
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent),
        styles(css),
        pseudo,
      ]
    }),
  }
}

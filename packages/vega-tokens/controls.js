/**
 * The controls' own values, each defined here once: sizes, opacities, timings and colours. Lengths are logical pixels
 * and durations seconds. A tint is a theme colour (`{color.*}`) at an alpha, or mixed over another in OKLab.
 */
export const controls = {
  recipes: {
    button: {
      disabledOpacity: 0.5,
      primaryHoverOpacity: 0.8,
      borderWidth: 1,
      seamOpacity: 0.25,
      trailingOpacity: 0.65,
      focus: { width: 2, opacity: 0.5 },
      status: {
        fontSize: 14,
        lineHeight: 16,
        maxWidth: 148,
        detailFontSize: 12,
        detailMaxWidth: 192,
        detailOpacity: 0.75,
      },
      sm: {
        height: 32,
        paddingX: 12,
        iconSidePadding: 10,
        gap: 6,
        glyph: 16,
        fontSize: 12,
        lineHeight: 16,
      },
      md: {
        height: 40,
        paddingX: 16,
        iconSidePadding: 12,
        gap: 8,
        glyph: 16,
        fontSize: 14,
        lineHeight: 20,
      },
      lg: {
        height: 48,
        paddingX: 24,
        iconSidePadding: 16,
        gap: 8,
        glyph: 20,
        fontSize: 16,
        lineHeight: 24,
      },
      secondary: {
        fillOpacity: 0.1,
        hoverFillOpacity: 0.15,
        borderOpacity: 0,
        hoverBorderOpacity: 0,
        pressedBorderOpacity: 0,
        foregroundOpacity: 1,
        pressedFillOpacity: 0.2,
      },
      overlay: {
        fillOpacity: 0.58,
        hoverFillOpacity: 0.78,
        borderOpacity: 0.16,
        hoverBorderOpacity: 0.45,
      },
      ghost: { fillOpacity: 0.07, foregroundOpacity: 0.75, labelOpacity: 0.8 },
      danger: {
        fillOpacity: 0.2,
        hoverFillOpacity: 0.3,
        labelMixOpacity: 0.8,
        focusOpacity: 0.4,
      },
    },
    dialog: {
      closeScale: 0.98,
      backdropOpacity: 0.55,
      width: 384,
      margin: 16,
      padding: 24,
      gap: 24,
      headerGap: 8,
      footerGap: 8,
      closeInset: 16,
      titleSize: 18,
      titleLineHeight: 28,
      textLineHeight: 20,
      readingHeightFraction: 0.88,
      readingMaxHeight: 900,
      fadeDuration: 0.15,
      scaleDuration: 0.3,
      exitDuration: 0.15,
    },
    tooltip: {
      maxWidth: 320,
      paddingX: 12,
      paddingY: 6,
      gap: 6,
      fontSize: 12,
      lineHeight: 16,
      arrowSize: 10,
      arrowOut: 3,
      offset: 8,
      edgeMargin: 5,
      openDelay: 0.3,
      sweepDelay: 0.4,
      fadeDuration: 0.15,
    },
    fade: { duration: 0.15 },
    focusRing: { width: 3, opacity: 0.5 },
  },
  /** The cubic Bézier nearest the shared spring, for a renderer whose transitions take no sampled curve. */
  settleCurve: [0.227, 0.373, 0.03, 1.118],
  tints: {
    buttonPrimaryHoverFill: {
      color: "{color.primary}",
      alpha: "{recipes.button.primaryHoverOpacity}",
    },
    buttonSecondaryFill: {
      color: "{color.foreground}",
      alpha: "{recipes.button.secondary.fillOpacity}",
    },
    buttonSecondaryHoverFill: {
      color: "{color.foreground}",
      alpha: "{recipes.button.secondary.hoverFillOpacity}",
    },
    buttonSecondaryPressedFill: {
      color: "{color.foreground}",
      alpha: "{recipes.button.secondary.pressedFillOpacity}",
    },
    buttonOverlayFill: {
      color: "{color.background}",
      alpha: "{recipes.button.overlay.fillOpacity}",
    },
    buttonOverlayHoverFill: {
      color: "{color.background}",
      alpha: "{recipes.button.overlay.hoverFillOpacity}",
    },
    buttonOverlayBorder: {
      color: "{color.white}",
      alpha: "{recipes.button.overlay.borderOpacity}",
    },
    buttonOverlayHoverBorder: {
      color: "{color.white}",
      alpha: "{recipes.button.overlay.hoverBorderOpacity}",
    },
    buttonGhostLabel: {
      color: "{color.foreground}",
      alpha: "{recipes.button.ghost.labelOpacity}",
    },
    buttonDangerFill: {
      color: "{color.destructive}",
      alpha: "{recipes.button.danger.fillOpacity}",
    },
    buttonDangerHoverFill: {
      color: "{color.destructive}",
      alpha: "{recipes.button.danger.hoverFillOpacity}",
    },
    buttonFocusRing: {
      color: "{color.ring}",
      alpha: "{recipes.button.focus.opacity}",
    },
    buttonDangerFocus: {
      color: "{color.destructive}",
      alpha: "{recipes.button.danger.focusOpacity}",
    },
    buttonPrimarySeam: {
      color: "{color.primary-foreground}",
      alpha: "{recipes.button.seamOpacity}",
    },
    buttonSecondarySeam: {
      color: "{color.foreground}",
      alpha: "{recipes.button.seamOpacity}",
    },
    buttonDangerSeam: {
      color: "{color.destructive}",
      alpha: "{recipes.button.seamOpacity}",
    },
    buttonDangerLabel: {
      color: "{color.destructive}",
      over: "{color.foreground}",
      alpha: "{recipes.button.danger.labelMixOpacity}",
    },
    buttonPendingFill: { color: "{color.foreground}", alpha: 0.15 },
    dialogScrim: { color: "{color.black}", alpha: 0.65 },
  },
}

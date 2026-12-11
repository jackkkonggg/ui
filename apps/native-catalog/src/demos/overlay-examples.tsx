import React from "react"

import { HoverBasic, HoverSides, SpecialTooltip } from "./overlay-hints"
import { MenuExample } from "./overlay-menu"
import { NoticeExample } from "./overlay-notice"
import {
  AlertExample,
  Alignments,
  DialogExample,
  DrawerExample,
  PopoverExample,
  ResponsiveDrawer,
  SheetExample,
  SheetSides,
} from "./overlay-panel"

export const overlayExamples = {
  "alert-dialog-basic": () => <AlertExample name="basic" />,
  "alert-dialog-small": () => <AlertExample name="small" />,
  "alert-dialog-media": () => <AlertExample name="media" />,
  "alert-dialog-small-media": () => <AlertExample name="small-media" />,
  "alert-dialog-destructive": () => <AlertExample name="destructive" />,
  "dialog-close-button": () => <DialogExample name="close-button" />,
  "dialog-no-close-button": () => <DialogExample name="no-close-button" />,
  "dialog-sticky-footer": () => <DialogExample name="sticky-footer" />,
  "dialog-scrollable-content": () => (
    <DialogExample name="scrollable-content" />
  ),
  "sheet-side": () => <SheetSides />,
  "sheet-no-close-button": () => <SheetExample />,
  "drawer-sides": () => <DrawerExample name="sides" />,
  "drawer-swipe-handle": () => <DrawerExample name="swipe-handle" />,
  "drawer-nested": () => <DrawerExample name="nested" />,
  "drawer-non-modal": () => <DrawerExample name="non-modal" />,
  "drawer-snap-points": () => <DrawerExample name="snap-points" />,
  "drawer-dialog": () => <ResponsiveDrawer />,
  "popover-basic": () => <PopoverExample />,
  "popover-alignments": () => <Alignments />,
  "popover-form": () => <PopoverExample form />,
  "dropdown-menu-basic": () => <MenuExample name="dropdown-menu-basic" />,
  "dropdown-menu-submenu": () => <MenuExample name="dropdown-menu-submenu" />,
  "dropdown-menu-shortcuts": () => (
    <MenuExample name="dropdown-menu-shortcuts" />
  ),
  "dropdown-menu-icons": () => <MenuExample name="dropdown-menu-icons" />,
  "dropdown-menu-checkboxes": () => (
    <MenuExample name="dropdown-menu-checkboxes" />
  ),
  "dropdown-menu-checkboxes-icons": () => (
    <MenuExample name="dropdown-menu-checkboxes-icons" />
  ),
  "dropdown-menu-radio-group": () => (
    <MenuExample name="dropdown-menu-radio-group" />
  ),
  "dropdown-menu-radio-icons": () => (
    <MenuExample name="dropdown-menu-radio-icons" />
  ),
  "dropdown-menu-destructive": () => (
    <MenuExample name="dropdown-menu-destructive" />
  ),
  "dropdown-menu-avatar": () => <MenuExample name="dropdown-menu-avatar" />,
  "dropdown-menu-complex": () => <MenuExample name="dropdown-menu-complex" />,
  "context-menu-basic": () => <MenuExample name="context-menu-basic" />,
  "context-menu-submenu": () => <MenuExample name="context-menu-submenu" />,
  "context-menu-shortcuts": () => <MenuExample name="context-menu-shortcuts" />,
  "context-menu-groups": () => <MenuExample name="context-menu-groups" />,
  "context-menu-icons": () => <MenuExample name="context-menu-icons" />,
  "context-menu-checkboxes": () => (
    <MenuExample name="context-menu-checkboxes" />
  ),
  "context-menu-radio": () => <MenuExample name="context-menu-radio" />,
  "context-menu-destructive": () => (
    <MenuExample name="context-menu-destructive" />
  ),
  "context-menu-sides": () => <MenuExample name="context-menu-sides" />,
  "menubar-checkbox": () => <MenuExample name="menubar-checkbox" />,
  "menubar-radio": () => <MenuExample name="menubar-radio" />,
  "menubar-submenu": () => <MenuExample name="menubar-submenu" />,
  "menubar-icons": () => <MenuExample name="menubar-icons" />,
  "hover-card-demo": () => <HoverBasic />,
  "hover-card-sides": () => <HoverSides />,
  "tooltip-sides": () => <HoverSides tooltip />,
  "tooltip-keyboard": () => <SpecialTooltip />,
  "tooltip-disabled": () => <SpecialTooltip disabled />,
  "sonner-types": () => <NoticeExample kind="sonner" example="types" />,
  "sonner-description": () => (
    <NoticeExample kind="sonner" example="description" />
  ),
  "sonner-position": () => <NoticeExample kind="sonner" example="position" />,
  "toast-types": () => <NoticeExample kind="toast" example="types" />,
  "toast-promise": () => <NoticeExample kind="toast" example="promise" />,
}

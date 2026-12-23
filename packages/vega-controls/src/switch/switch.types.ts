export type SwitchProps = {
  checked: boolean
  onToggle: () => void
  /** The switch's accessible name. */
  label: string
  disabled?: boolean
}

/**
 * Type-level checks that a host component accepts a contract. Use them in a type alias that the host's typecheck
 * compiles:
 *
 *   export type WebBadgeConforms = Expect<Conforms<React.ComponentProps<typeof Badge>, BadgeProps>>
 */

/** Contract props the host doesn't accept at all. */
export type MissingProps<Host, Contract> = Exclude<keyof Contract, keyof Host>

/**
 * `true` when `Host` accepts every `Contract` prop with a compatible type. The `Contract extends Host` constraint
 * checks prop types and fails when the host requires a prop the contract lacks. `MissingProps` catches contract props
 * the host has no slot for, which plain assignability would let through as excess properties.
 */
export type Conforms<Host, Contract extends Host> = [
  MissingProps<Host, Contract>,
] extends [never]
  ? true
  : { missingProps: MissingProps<Host, Contract> }

/** Compiles only when `T` is `true`. */
export type Expect<T extends true> = T

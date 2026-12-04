"use client";

import { Field, FieldControl, FieldLabel } from "../ui/field";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus,
  type TriggerMenuDataItem,
} from "../ui/trigger-menu";

const friends = [
  { value: "maya", label: "Maya Okafor" },
  { value: "theo", label: "Theo Lindqvist" },
  { value: "priya", label: "Priya Raman" },
  { value: "jonas", label: "Jonas Becker" },
];

export default function TriggerMenuDemo() {
  return (
    <TriggerMenu triggers={[{ char: "@", type: "mention", items: friends }]}>
      <Field style={{ width: "min(22rem, 100%)" }}>
        <FieldLabel>Watch party message</FieldLabel>
        <FieldControl render={<TriggerMenuInput placeholder="Type @ to invite a friend…" />} />
      </Field>
      <div data-slot="visually-hidden">
        <TriggerMenuStatus />
      </div>
      <TriggerMenuContent>
        <TriggerMenuEmpty>No friends match.</TriggerMenuEmpty>
        <TriggerMenuList>
          {(state) =>
            (state.items as TriggerMenuDataItem[]).map((item) => (
              <TriggerMenuItem key={item.value} value={item.value} label={item.label}>
                {item.label}
              </TriggerMenuItem>
            ))
          }
        </TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  );
}

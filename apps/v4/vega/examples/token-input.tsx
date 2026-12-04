"use client";

import { X } from "@phosphor-icons/react/dist/ssr/X";
import { Field, FieldDescription, FieldLabel } from "../ui/field";
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  type TokenInputValue,
} from "../ui/token-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuItem,
  TriggerMenuList,
  type TriggerMenuDataItem,
} from "../ui/trigger-menu";

const friends = [
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

const draft: TokenInputValue = [
  "Dune: Part Two at 9 tonight with ",
  { type: "mention", value: "ines", label: "Inès Moreau" },
  " ",
];

export default function TokenInputDemo() {
  return (
    <Field style={{ width: "min(26rem, 100%)" }}>
      <FieldLabel>Watch party invite</FieldLabel>
      <TokenInput
        defaultValue={draft}
        renderToken={(token) => (
          <TokenInputToken>
            {token.label}
            <TokenInputTokenRemove aria-label={`Remove ${token.label}`}>
              <X aria-hidden="true" />
            </TokenInputTokenRemove>
          </TokenInputToken>
        )}
      >
        <TokenInputEditor placeholder="Type @ to invite a friend…" />
        <TriggerMenu triggers={[{ char: "@", type: "mention", items: friends }]}>
          <TriggerMenuContent>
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
      </TokenInput>
      <FieldDescription>Type @ to mention someone from your friends list.</FieldDescription>
    </Field>
  );
}

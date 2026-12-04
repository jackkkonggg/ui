"use client";

import { createParts } from "@ui-sdk/react/primitive";
import { codeBlockCopyButton } from "./primitives/code-block-copy-button";

export const { Root: CodeBlockCopyButton } = createParts(codeBlockCopyButton, { root: "button" });

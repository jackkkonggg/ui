"use client";

import { FileText } from "@phosphor-icons/react/dist/ssr/FileText";
import { UploadSimple } from "@phosphor-icons/react/dist/ssr/UploadSimple";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "../ui/file-input";

export default function FileInputDemo() {
  return (
    <FileInput multiple accept={[".srt", ".vtt"]} maxFiles={4}>
      <FileInputDropzone>
        <UploadSimple aria-hidden="true" />
        <p>Drop subtitle files here</p>
        <p data-slot="hint">SRT or WebVTT, up to 4 languages.</p>
        <FileInputTrigger>Choose files</FileInputTrigger>
      </FileInputDropzone>
      <FileInputList aria-label="Subtitle files">
        <FileInputItem>
          {({ file }) => (
            <>
              <FileText aria-hidden="true" />
              <span>{file.name}</span>
              <span data-slot="hint">{formatFileSize(file.size)}</span>
              <FileInputItemRemove aria-label={`Remove ${file.name}`}>
                <X aria-hidden="true" />
              </FileInputItemRemove>
            </>
          )}
        </FileInputItem>
      </FileInputList>
    </FileInput>
  );
}

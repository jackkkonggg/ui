"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "../button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../dialog";
import { FileInput, FileInputTrigger } from "../file-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "../select";
import { Database } from "@phosphor-icons/react/dist/ssr/Database";
import { UploadSimple } from "@phosphor-icons/react/dist/ssr/UploadSimple";
import { readSnapshot, type Snapshot } from "./telemetry";
import styles from "./monitoring.module.css";

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  icon?: ReactNode;
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
    >
      <SelectTrigger size="sm" aria-label={label} className={styles.filter}>
        {icon}
        <SelectValue />
      </SelectTrigger>
      <SelectContent size="sm">
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function SourcePicker({
  name,
  onImport,
  onReset,
}: {
  name: string;
  onImport: (snapshot: Snapshot) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const readId = useRef(0);

  function changeOpen(next: boolean) {
    readId.current++;
    setBusy(false);
    setError("");
    setOpen(next);
  }

  async function load(file: File) {
    const id = ++readId.current;
    setBusy(true);
    setError("");
    try {
      const content = await file.text();
      if (id !== readId.current) return;
      onImport(readSnapshot(content, file.name));
      changeOpen(false);
    } catch (cause) {
      if (id === readId.current) setError(cause instanceof Error ? cause.message : "The file could not be read.");
    } finally {
      if (id === readId.current) setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger size="sm">
        <Database aria-hidden />
        Data source
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Data source</DialogTitle>
        <DialogDescription>
          Explore the sample or open a local JSON snapshot. The file stays in this tab.
        </DialogDescription>
        <p className={styles.sourceName}>Current source · {name}</p>
        <FileInput
          accept={[".json", "application/json"]}
          value={[]}
          disabled={busy}
          maxSize={5 * 1024 * 1024}
          onValueChange={(files) => {
            if (files[0]) void load(files[0]);
          }}
          onReject={() => setError("Choose a JSON file up to 5 MiB.")}
        >
          <FileInputTrigger>
            <UploadSimple aria-hidden />
            {busy ? "Reading snapshot…" : "Open JSON snapshot"}
          </FileInputTrigger>
        </FileInput>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.dialogActions}>
          <Button
            size="sm"
            onClick={() => {
              onReset();
              changeOpen(false);
            }}
          >
            Use sample snapshot
          </Button>
          <DialogClose size="sm" variant="ghost">
            Cancel
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

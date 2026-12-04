"use client";

import { Button } from "../ui/button";
import { Toast, ToastAction, ToastDescription, ToastRegion, ToastTitle, createToaster } from "../ui/toast";
import { useEffect, useState } from "react";

const episodes = ["Good News About Hell", "Half Loop", "In Perpetuity", "Macrodata Refinement"];

export default function ToastDemo() {
  const [toast] = useState(() => createToaster());
  const [count, setCount] = useState(0);

  useEffect(() => () => toast.dismiss(), [toast]);

  return (
    <>
      <Button
        variant="solid"
        onClick={() => {
          const episode = episodes[count % episodes.length];
          setCount(count + 1);
          toast(`Downloaded “${episode}”`, {
            description: "Severance · Season 1 · Available offline",
            action: { label: "Play", onAction: () => undefined },
          });
        }}
      >
        Download episode
      </Button>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            <div data-slot="stack">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction data-variant="solid" data-size="sm" />
          </Toast>
        )}
      </ToastRegion>
    </>
  );
}

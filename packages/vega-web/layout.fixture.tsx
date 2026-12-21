import * as React from "react"
import { Button } from "@jackkkonggg/vega-web/button"
import { SplitButton } from "@jackkkonggg/vega-web/button-layout"

const labels = ["Save", "Saving changes", "Saved", "Try again"]
export const statuses = [
  "Download",
  "Finding a copy",
  "Downloading 100%",
  "Paused 39%",
  "Try again",
  "Waiting for a connection",
  "Needs you, download again",
  "Ready",
]

function RecoveryAction() {
  const [failed, setFailed] = React.useState(false)
  return (
    <SplitButton
      trigger={
        <Button variant="outline" size="icon-lg">
          +
        </Button>
      }
    >
      <Button
        id="recovery"
        size="lg"
        labelSet={{
          layout: "status",
          icon: <svg />,
          value: failed
            ? "Section needs attention"
            : "Download rest of section",
          detail: failed ? "Download again" : null,
        }}
        onClick={() => setFailed(!failed)}
      />
    </SplitButton>
  )
}

function StatusAction() {
  const [index, setIndex] = React.useState(0)
  return (
    <SplitButton trigger={<Button size="icon-lg">+</Button>}>
      <Button
        id="status"
        size="lg"
        labelSet={{
          layout: "status",
          icon:
            index === 0 ? (
              <svg viewBox="0 0 16 16" />
            ) : (
              <span className="size-7" />
            ),
          value: statuses[index],
        }}
        onClick={() => setIndex((index + 1) % statuses.length)}
      />
    </SplitButton>
  )
}

export function Demo() {
  const [step, setStep] = React.useState(0)
  const value = labels[step]
  return (
    <main>
      <SplitButton
        trigger={
          <span>
            <Button size="icon-lg" variant="secondary">
              +
            </Button>
          </span>
        }
      >
        <Button
          size="lg"
          variant="secondary"
          labelSet={{ value, labels, icon: <svg viewBox="0 0 16 16" /> }}
          onClick={() => {
            if (step !== 0) {
              setStep((step + 1) % labels.length)
              return
            }
            setStep(1)
            return new Promise<void>((resolve) => {
              window.addEventListener(
                "saved",
                () => {
                  setStep(2)
                  resolve()
                },
                { once: true }
              )
            })
          }}
        />
      </SplitButton>
      <Button labelSet={{ value, labels }} />
      <StatusAction />
      <RecoveryAction />
      <Button id="next">Cancel</Button>
    </main>
  )
}

import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import fixtures from "./control-fixtures.json"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"
import { OtpSlots } from "./otp-slots"

const fruit = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map(
  (label) => ({ label, value: label.toLowerCase() })
)
type PickerOption = {
  value: string
  label: string
  disabled?: boolean
  group?: string
}
function Picker({
  label = "Fruit",
  width = 192,
  placeholder = "Select a fruit",
  options = fruit,
  disabled = false,
  invalid = false,
  showLabel = false,
  description,
}: {
  label?: string
  width?: number
  placeholder?: string
  options?: readonly PickerOption[]
  disabled?: boolean
  invalid?: boolean
  showLabel?: boolean
  description?: string
}) {
  const p = V.usePalette()
  const groups = new Map<string | undefined, PickerOption[]>()
  for (const option of options)
    groups.set(option.group, [...(groups.get(option.group) ?? []), option])
  const item = (option: PickerOption) => (
    <V.SelectItem
      key={option.value}
      value={option.value}
      disabled={option.disabled}
    >
      {option.label}
    </V.SelectItem>
  )
  const select = (
    <V.Select
      disabled={disabled}
      testID={"select-variant-" + label.toLowerCase().replaceAll(" ", "-")}
    >
      <V.SelectTrigger
        aria-label={showLabel ? undefined : label}
        aria-invalid={invalid}
      >
        <V.SelectValue placeholder={placeholder} />
      </V.SelectTrigger>
      <V.SelectContent>
        {[...groups].map(([group, members], index) =>
          group ? (
            <React.Fragment key={group}>
              {index > 0 && <V.SelectSeparator />}
              <V.SelectGroup>
                <V.SelectLabel>{group}</V.SelectLabel>
                {members.map(item)}
              </V.SelectGroup>
            </React.Fragment>
          ) : (
            members.map(item)
          )
        )}
      </V.SelectContent>
    </V.Select>
  )
  return (
    <DemoFrame width={width} gap={8}>
      {showLabel ? (
        <V.Field data-invalid={invalid}>
          <V.FieldLabel>{label}</V.FieldLabel>
          {select}
        </V.Field>
      ) : (
        select
      )}
      {invalid && (
        <V.Text type="body-sm" style={{ color: p.destructive }}>
          Please select a fruit.
        </V.Text>
      )}
      {description && <Hint>{description}</Hint>}
    </DemoFrame>
  )
}
function AlignedSelect() {
  const [align, toggle] = useState(false),
    [fruitValue, choose] = useState("banana")
  return (
    <DemoFrame width={320} gap={20}>
      <V.Field orientation="horizontal">
        <V.FieldContent>
          <V.FieldLabel>Align Item</V.FieldLabel>
          <V.FieldDescription>
            Toggle to align the item with the trigger.
          </V.FieldDescription>
        </V.FieldContent>
        <V.Switch checked={align} onCheckedChange={toggle} />
      </V.Field>
      <V.Select
        value={fruitValue}
        onValueChange={choose}
        testID="aligned-fruit"
      >
        <V.SelectTrigger aria-label="Fruit">
          <V.SelectValue placeholder="Select a fruit" />
        </V.SelectTrigger>
        <V.SelectContent alignItemWithTrigger={align}>
          {fruit.map((option) => (
            <V.SelectItem key={option.value} value={option.value}>
              {option.label}
            </V.SelectItem>
          ))}
        </V.SelectContent>
      </V.Select>
    </DemoFrame>
  )
}
function Otp({
  size = 6,
  group,
  label = "Verification code",
  showLabel = false,
  initial = "",
  disabled = false,
  invalid = false,
  controlled = false,
  pattern = "digits",
}: {
  size?: number
  group?: number
  label?: string
  showLabel?: boolean
  initial?: string
  disabled?: boolean
  invalid?: boolean
  controlled?: boolean
  pattern?: "digits" | "alphanumeric"
}) {
  const [value, set] = useState(initial)
  return (
    <View style={{ gap: 8 }}>
      <V.Field data-invalid={invalid}>
        {showLabel && <V.FieldLabel>{label}</V.FieldLabel>}
        <V.InputOTP
          aria-label={showLabel ? undefined : label}
          maxLength={size}
          value={value}
          onValueChange={set}
          disabled={disabled}
          pattern={pattern}
        >
          <OtpSlots length={size} group={group} />
        </V.InputOTP>
      </V.Field>
      {controlled && (
        <V.Text type="body-sm" style={{ textAlign: "center" }}>
          {value ? "You entered: " + value : "Enter your one-time password."}
        </V.Text>
      )}
    </View>
  )
}
function Accordions({ variant }: { variant: keyof typeof fixtures.accordion }) {
  const p = V.usePalette(),
    items = fixtures.accordion[variant]
  const content = (
    <V.Accordion
      multiple={variant === "multiple"}
      defaultValue={variant === "disabled" ? [] : [items[0].id]}
    >
      {items.map((item) => (
        <V.AccordionItem
          key={item.id}
          value={item.id}
          disabled={"disabled" in item && item.disabled}
        >
          <V.AccordionTrigger>{item.title}</V.AccordionTrigger>
          <V.AccordionContent>
            <V.Text type="body-sm" style={{ lineHeight: 22 }}>
              {item.body}
            </V.Text>
          </V.AccordionContent>
        </V.AccordionItem>
      ))}
    </V.Accordion>
  )
  return (
    <DemoFrame width={384}>
      {variant === "card" ? (
        <V.Card style={{ gap: 24, padding: 24 }}>
          <View style={{ gap: 4 }}>
            <V.Text
              type="label-strong"
              style={{ fontSize: 16, lineHeight: 24, letterSpacing: -0.4 }}
            >
              Subscription &amp; Billing
            </V.Text>
            <Hint>
              Common questions about your account, plans, payments and
              cancellations.
            </Hint>
          </View>
          {content}
        </V.Card>
      ) : variant === "borders" ? (
        <View
          style={{
            borderWidth: 1,
            borderRadius: radii.lg,
            borderColor: p.border,
            paddingHorizontal: 16,
          }}
        >
          {content}
        </View>
      ) : (
        content
      )}
    </DemoFrame>
  )
}
function InputGroupIcons() {
  return (
    <DemoFrame width={384} gap={24}>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Search" placeholder="Search..." />
        <V.InputGroupAddon>
          <DemoIcon name="MagnifyingGlass" muted />
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Email"
          keyboardType="email-address"
          placeholder="Enter your email"
        />
        <V.InputGroupAddon>
          <DemoIcon name="Envelope" muted />
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Card number" placeholder="Card number" />
        <V.InputGroupAddon>
          <DemoIcon name="CreditCard" muted />
        </V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          <DemoIcon name="Check" muted />
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Card number" placeholder="Card number" />
        <V.InputGroupAddon align="inline-end">
          {
            <DemoRow>
              <DemoIcon name="Star" muted />
              <DemoIcon name="Info" muted />
            </DemoRow>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  )
}
function SpinnerInputs() {
  return (
    <DemoFrame width={384} gap={24}>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Search" placeholder="Searching..." />
        <V.InputGroupAddon align="inline-end">
          <V.Spinner />
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Process" placeholder="Processing..." />
        <V.InputGroupAddon>
          <V.Spinner />
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Save" placeholder="Saving changes..." />
        <V.InputGroupAddon align="inline-end">
          {
            <DemoRow>
              <Hint>Saving...</Hint>
              <V.Spinner />
            </DemoRow>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Refresh"
          placeholder="Refreshing data..."
        />
        <V.InputGroupAddon>
          <V.Spinner />
        </V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {<Hint>Please wait...</Hint>}
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  )
}
function RangeExample({
  initial,
  step = 1,
  max = 100,
  labels,
  readout,
}: {
  initial: number[]
  step?: number
  max?: number
  labels: string[]
  readout?: "temperature" | "price"
}) {
  const [values, set] = useState(initial)
  return (
    <DemoFrame width={320} gap={12}>
      {readout === "temperature" && (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <V.Text type="label">Temperature</V.Text>
          <Hint>{values.join(", ")}</Hint>
        </View>
      )}
      {readout === "price" && (
        <>
          <V.Text type="label">Price Range</V.Text>
          <Hint>
            Set your budget range (${values[0]} - {values[1]}).
          </Hint>
        </>
      )}
      <V.Slider
        aria-label={readout === "price" ? "Price Range" : "Value"}
        thumbLabels={labels}
        value={values}
        onValueChange={set}
        min={0}
        max={max}
        step={step}
      />
    </DemoFrame>
  )
}
function VerticalSliders() {
  const [left, setLeft] = useState(50),
    [right, setRight] = useState(25)
  return (
    <DemoRow gap={24}>
      <V.Slider
        aria-label="Value"
        value={left}
        onValueChange={setLeft}
        orientation="vertical"
      />
      <V.Slider
        aria-label="Value"
        value={right}
        onValueChange={setRight}
        orientation="vertical"
      />
    </DemoRow>
  )
}
const divisions = [
  ["Engineering", "engineering"],
  ["Design", "design"],
  ["Marketing", "marketing"],
  ["Sales", "sales"],
  ["Customer Support", "support"],
  ["Human Resources", "hr"],
  ["Finance", "finance"],
  ["Operations", "operations"],
].map(([label, value]) => ({ label, value }))
export const controlExamples = {
  "select-align-item": AlignedSelect,
  "select-groups": () => (
    <Picker
      label="Fruit or vegetable"
      options={[
        ...fruit.slice(0, 3).map((i) => ({ ...i, group: "Fruits" })),
        ...["Carrot", "Broccoli", "Spinach"].map((label) => ({
          value: label.toLowerCase(),
          label,
          group: "Vegetables",
        })),
      ]}
    />
  ),
  "select-scrollable": () => (
    <Picker
      label="Timezone"
      width={256}
      placeholder="Select a timezone"
      options={fixtures.timezones}
    />
  ),
  "select-disabled": () => (
    <Picker
      disabled
      options={fruit.map((i) => ({ ...i, disabled: i.value === "grapes" }))}
    />
  ),
  "select-invalid": () => (
    <Picker invalid showLabel options={fruit.slice(0, 3)} />
  ),
  "field-select": () => (
    <Picker
      label="Department"
      width={320}
      placeholder="Choose department"
      options={divisions}
      showLabel
      description="Select your department or area of work."
    />
  ),
  "input-otp-pattern": () => <Otp label="Digits Only" showLabel />,
  "input-otp-four-digits": () => <Otp size={4} />,
  "input-otp-controlled": () => <Otp controlled />,
  "input-otp-separator": () => <Otp group={2} />,
  "input-otp-disabled": () => <Otp group={3} disabled initial="123456" />,
  "input-otp-invalid": () => <Otp group={2} invalid initial="000000" />,
  "input-otp-alphanumeric": () => <Otp group={3} pattern="alphanumeric" />,
  "accordion-basic": () => <Accordions variant="basic" />,
  "accordion-multiple": () => <Accordions variant="multiple" />,
  "accordion-disabled": () => <Accordions variant="disabled" />,
  "accordion-borders": () => <Accordions variant="borders" />,
  "accordion-card": () => <Accordions variant="card" />,
  "input-group-inline-start": () => (
    <DemoFrame width={384} gap={8}>
      <V.Field>
        <V.FieldLabel>Input</V.FieldLabel>
        <V.InputGroup>
          <V.InputGroupInput placeholder="Search..." />
          <V.InputGroupAddon>
            <DemoIcon name="MagnifyingGlass" muted />
          </V.InputGroupAddon>
        </V.InputGroup>
      </V.Field>
      <Hint>Icon positioned at the start.</Hint>
    </DemoFrame>
  ),
  "input-group-inline-end": () => (
    <DemoFrame width={384} gap={8}>
      <V.Field>
        <V.FieldLabel>Input</V.FieldLabel>
        <V.InputGroup>
          <V.InputGroupInput secureTextEntry placeholder="Enter password" />
          <V.InputGroupAddon align="inline-end">
            <DemoIcon name="EyeSlash" muted />
          </V.InputGroupAddon>
        </V.InputGroup>
      </V.Field>
      <Hint>Icon positioned at the end.</Hint>
    </DemoFrame>
  ),
  "input-group-icon": InputGroupIcons,
  "input-group-spinner": SpinnerInputs,
  "input-group-kbd": () => (
    <DemoFrame width={384}>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Search" placeholder="Search..." />
        <V.InputGroupAddon>
          <DemoIcon name="MagnifyingGlass" muted />
        </V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {<V.Kbd>⌘K</V.Kbd>}
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  ),
  "kbd-button": () => (
    <V.Button variant="outline" style={{ alignSelf: "center" }}>
      Accept
      <V.Kbd>⏎</V.Kbd>
    </V.Button>
  ),
  "slider-range": () => (
    <RangeExample
      initial={[25, 50]}
      step={5}
      labels={["Minimum value", "Maximum value"]}
    />
  ),
  "slider-multiple": () => (
    <RangeExample
      initial={[10, 20, 70]}
      step={10}
      labels={["Low", "Mid", "High"]}
    />
  ),
  "slider-controlled": () => (
    <RangeExample
      initial={[0.3, 0.7]}
      max={1}
      step={0.1}
      labels={["Minimum temperature", "Maximum temperature"]}
      readout="temperature"
    />
  ),
  "field-slider": () => (
    <RangeExample
      initial={[200, 800]}
      max={1000}
      step={10}
      labels={["Minimum price", "Maximum price"]}
      readout="price"
    />
  ),
  "slider-vertical": VerticalSliders,
  "slider-disabled": () => (
    <DemoFrame width={320}>
      <V.Slider
        disabled
        aria-label="Value"
        value={50}
        onValueChange={() => {}}
      />
    </DemoFrame>
  ),
}

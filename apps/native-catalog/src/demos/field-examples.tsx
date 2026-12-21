import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors, sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { NativeModules, View } from "react-native"

import { useArticleTop } from "../example-viewport"
import { PaymentFields } from "./forms"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

function FieldBox({
  label,
  description,
  before = false,
  invalid = false,
  required = false,
  badge,
  children,
}: {
  label: string
  description?: string
  before?: boolean
  invalid?: boolean
  required?: boolean
  badge?: string
  children: React.ReactNode
}) {
  const p = V.usePalette()
  return (
    <V.Field data-invalid={invalid}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <V.FieldLabel>
          {label}
          {required && <V.Text style={{ color: p.destructive }}> *</V.Text>}
        </V.FieldLabel>
        {badge && <V.Badge>{badge}</V.Badge>}
      </View>
      {before && description && (
        <V.FieldDescription>{description}</V.FieldDescription>
      )}
      {children}
      {!before && description && (
        <V.FieldDescription>{description}</V.FieldDescription>
      )}
    </V.Field>
  )
}
type TextExampleProps = Omit<
  React.ComponentProps<typeof FieldBox>,
  "children"
> & {
  placeholder: string
  multiline?: boolean
  disabled?: boolean
  input?: Partial<V.InputProps>
}
function ExampleField({
  placeholder,
  multiline,
  disabled,
  input,
  ...field
}: TextExampleProps) {
  const Control = multiline ? V.Textarea : V.Input
  return (
    <FieldBox {...field}>
      <Control disabled={disabled} placeholder={placeholder} {...input} />
    </FieldBox>
  )
}
function InputGroupFields() {
  const [name, setName] = useState(""),
    [email, setEmail] = useState("")
  return (
    <DemoFrame width={320} gap={20}>
      <ExampleField
        label="Name"
        placeholder="Jordan Lee"
        input={{ value: name, onValueChange: setName }}
      />
      <ExampleField
        label="Email"
        placeholder="name@example.com"
        description="We'll send updates to this address."
        input={{
          keyboardType: "email-address",
          value: email,
          onValueChange: setEmail,
        }}
      />
      <DemoRow style={{ justifyContent: "flex-start" }}>
        <V.Button
          variant="outline"
          onClick={() => {
            setName("")
            setEmail("")
          }}
        >
          Reset
        </V.Button>
        <V.Button variant="default">Submit</V.Button>
      </DemoRow>
    </DemoFrame>
  )
}
function InputForm() {
  const [country, choose] = useState("us"),
    [name, setName] = useState(""),
    [required, markRequired] = useState(false)
  return (
    <DemoFrame width={384} gap={20}>
      <ExampleField
        label="Name"
        placeholder="Evil Rabbit"
        invalid={required && !name.trim()}
        input={{ value: name, onValueChange: setName }}
      />
      <ExampleField
        label="Email"
        placeholder="john@example.com"
        description="We'll never share your email with anyone."
        input={{ keyboardType: "email-address" }}
      />
      <View style={{ flexDirection: "row", gap: 16 }}>
        <View style={{ flex: 1 }}>
          <ExampleField
            label="Phone"
            placeholder="+1 (555) 123-4567"
            input={{ keyboardType: "phone-pad" }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <V.Field>
            <V.FieldLabel>Country</V.FieldLabel>
            <V.Select value={country} onValueChange={choose}>
              <V.SelectTrigger>
                <V.SelectValue />
              </V.SelectTrigger>
              <V.SelectContent>
                {[
                  { label: "United States", value: "us" },
                  { label: "United Kingdom", value: "uk" },
                  { label: "Canada", value: "ca" },
                ].map((option) => (
                  <V.SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </V.SelectItem>
                ))}
              </V.SelectContent>
            </V.Select>
          </V.Field>
        </View>
      </View>
      <ExampleField label="Address" placeholder="123 Main St" />
      <DemoRow style={{ justifyContent: "flex-start" }}>
        <V.Button variant="outline">Cancel</V.Button>
        <V.Button variant="default" onClick={() => markRequired(true)}>
          Submit
        </V.Button>
      </DemoRow>
    </DemoFrame>
  )
}
function TextareaButton() {
  return (
    <DemoFrame width={320} gap={8}>
      <V.Textarea aria-label="Message" placeholder="Type your message here." />
      <V.Button variant="default" style={{ alignSelf: "stretch" }}>
        Send message
      </V.Button>
    </DemoFrame>
  )
}
function TypedField(props: TextExampleProps) {
  return (
    <DemoFrame width={320}>
      <ExampleField {...props} />
    </DemoFrame>
  )
}
function Check({
  start = false,
  label,
  description,
  "aria-invalid": invalid,
  ...props
}: Omit<
  React.ComponentProps<typeof V.Checkbox>,
  "checked" | "onCheckedChange"
> & { start?: boolean; label: string; description?: string }) {
  const [checked, set] = useState(start)
  return (
    <V.Field orientation="horizontal" data-invalid={invalid}>
      <V.Checkbox {...props} checked={checked} onCheckedChange={set} />
      {description ? (
        <V.FieldContent>
          <V.FieldLabel>{label}</V.FieldLabel>
          <V.FieldDescription>{description}</V.FieldDescription>
        </V.FieldContent>
      ) : (
        <V.FieldLabel>{label}</V.FieldLabel>
      )}
    </V.Field>
  )
}
function ToggleSwitch({
  start = false,
  card = false,
  trailing = false,
  label,
  description,
  "aria-invalid": invalid,
  ...props
}: Omit<
  React.ComponentProps<typeof V.Switch>,
  "checked" | "onCheckedChange"
> & {
  start?: boolean
  card?: boolean
  trailing?: boolean
  label: string
  description?: string
}) {
  const [checked, set] = useState(start)
  const control = (
    <V.Switch {...props} checked={checked} onCheckedChange={set} />
  )
  const Title = card ? V.FieldTitle : V.FieldLabel
  const content = description ? (
    <V.FieldContent>
      <Title>{label}</Title>
      <V.FieldDescription>{description}</V.FieldDescription>
    </V.FieldContent>
  ) : (
    <Title>{label}</Title>
  )
  const field = (
    <V.Field orientation="horizontal" data-invalid={invalid}>
      {trailing ? content : control}
      {trailing ? control : content}
    </V.Field>
  )
  return card ? <V.FieldLabel>{field}</V.FieldLabel> : field
}
const agreement = "Accept terms and conditions"
const devices = "Share across devices",
  focusDetail =
    "Focus is shared across devices, and turns off when you leave the app."
function DesktopChecks({ sync = false }: { sync?: boolean }) {
  return (
    <DemoFrame width={sync ? 320 : 336} gap={12}>
      <V.Text type="label">
        {sync
          ? "Show these items on the desktop"
          : "Show these items on the desktop:"}
      </V.Text>
      <Hint>Select the items you want to show on the desktop.</Hint>
      {[
        "Hard disks",
        "External disks",
        "CDs, DVDs, and iPods",
        "Connected servers",
      ].map((label, i) => (
        <Check label={label} key={label} start={!sync && i < 2} />
      ))}
      {sync && (
        <>
          <V.Separator />
          <Check
            label="Sync Desktop & Documents folders"
            start
            description="Your Desktop & Documents folders are being synced with iCloud Drive. You can access them from other devices."
          />
        </>
      )}
    </DemoFrame>
  )
}
type RadioOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}
function Radio({
  label,
  start,
  options,
  detail,
  legend = false,
  cards = false,
  width = cards ? 384 : 320,
  invalid = false,
}: {
  label: string
  start: string
  options: readonly RadioOption[]
  detail?: string
  legend?: boolean
  cards?: boolean
  width?: number
  invalid?: boolean
}) {
  const Title = cards ? V.FieldTitle : V.FieldLabel
  return (
    <DemoFrame width={width} gap={12}>
      {legend && <V.Text type="label">{label}</V.Text>}
      {detail && <Hint>{detail}</Hint>}
      <V.RadioGroup aria-label={label} defaultValue={start}>
        {options.map((option) => {
          const radio = (
            <V.RadioGroupItem
              value={option.value}
              disabled={option.disabled}
              aria-invalid={invalid}
            />
          )
          const text = option.description ? (
            <V.FieldContent>
              <Title>{option.label}</Title>
              <V.FieldDescription>{option.description}</V.FieldDescription>
            </V.FieldContent>
          ) : (
            <Title>{option.label}</Title>
          )
          const field = (
            <V.Field
              key={option.value}
              orientation="horizontal"
              data-invalid={invalid}
            >
              {cards ? text : radio}
              {cards ? radio : text}
            </V.Field>
          )
          return cards ? (
            <V.FieldLabel key={option.value}>{field}</V.FieldLabel>
          ) : (
            field
          )
        })}
      </V.RadioGroup>
    </DemoFrame>
  )
}
function PlanSet() {
  return (
    <Radio
      label="Subscription Plan"
      start="monthly"
      legend
      detail="Yearly and lifetime plans offer significant savings."
      options={[
        { value: "monthly", label: "Monthly ($9.99/month)" },
        { value: "yearly", label: "Yearly ($99.99/year)" },
        { value: "lifetime", label: "Lifetime ($299.99)" },
      ]}
    />
  )
}
function FileField() {
  const [file, setFile] = useState(""),
    [error, setError] = useState(""),
    [open, setOpen] = useState(false)
  const p = V.usePalette()
  async function choose() {
    setOpen(true)
    setError("")
    try {
      const name = await NativeModules.VegaCatalogFiles.chooseImage()
      if (name) setFile(name)
    } catch {
      setError("Unable to open the file picker. Try again.")
    } finally {
      setOpen(false)
    }
  }
  return (
    <DemoFrame width={320}>
      <FieldBox label="Picture" description="Select a picture to upload.">
        <View
          style={{
            borderWidth: 1,
            borderColor: p.input,
            borderRadius: radii.md,
            backgroundColor:
              p === colors.dark ? p.foreground + "12" : "transparent",
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 8,
            minHeight: 38,
          }}
        >
          <V.Button variant="ghost" size="sm" disabled={open} onClick={choose}>
            Choose File
          </V.Button>
          <V.Text numberOfLines={1} type="body-sm" style={{ flex: 1 }}>
            {file || "No file chosen"}
          </V.Text>
        </View>
        {!!error && (
          <V.Text accessibilityRole="alert" type="caption">
            {error}
          </V.Text>
        )}
      </FieldBox>
    </DemoFrame>
  )
}
function NotificationFields() {
  const top = useArticleTop()
  return (
    <DemoFrame width={320} gap={28}>
      <View style={{ gap: 8 }}>
        <V.Text type="label">Responses</V.Text>
        <Hint>
          Get notified when ChatGPT responds to requests that take time, like
          research or image generation.
        </Hint>
        <Check start disabled label="Push notifications" />
      </View>
      <V.Separator />
      <View style={{ gap: 8 }}>
        <V.Text type="label">Tasks</V.Text>
        <Hint>
          Get notified when tasks you’ve created have updates.{" "}
          <V.Text
            accessibilityRole="link"
            onPress={top}
            style={{ textDecorationLine: "underline" }}
          >
            Manage tasks
          </V.Text>
        </Hint>
        <Check label="Push notifications" />
        <Check label="Email notifications" />
      </View>
    </DemoFrame>
  )
}
function ResponsiveField() {
  const [name, set] = useState(""),
    [submitted, submit] = useState(false),
    [wide, width] = useState(false)
  return (
    <DemoFrame width={512} gap={16}>
      <View style={{ gap: 4 }}>
        <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
          Profile
        </V.Text>
        <Hint>Fill in your profile information.</Hint>
      </View>
      <View
        onLayout={(e) => width(e.nativeEvent.layout.width >= 448)}
        style={{ gap: 16, flexDirection: wide ? "row" : "column" }}
      >
        <View style={{ flex: wide ? 1 : undefined, gap: 4 }}>
          <V.Text type="label">Name</V.Text>
          <Hint>Provide your full name for identification</Hint>
        </View>
        <View style={{ width: wide ? 184 : "100%" }}>
          <V.Field>
            <V.Input
              aria-label="Name"
              placeholder="Evil Rabbit"
              value={name}
              onValueChange={set}
            />
            <V.FieldError>
              {submitted && !name.trim()
                ? "Please fill in this field."
                : undefined}
            </V.FieldError>
          </V.Field>
        </View>
      </View>
      <DemoRow style={{ justifyContent: "flex-start" }}>
        <V.Button variant="default" onClick={() => submit(true)}>
          Submit
        </V.Button>
        <V.Button
          variant="outline"
          onClick={() => {
            set("")
            submit(false)
          }}
        >
          Cancel
        </V.Button>
      </DemoRow>
    </DemoFrame>
  )
}
export const fieldExamples = {
  "input-file": FileField,
  "field-responsive": ResponsiveField,
  "field-group": NotificationFields,
  "field-demo": PaymentFields,
  "input-basic": () => (
    <DemoFrame width={320}>
      <V.Input aria-label="Enter text" placeholder="Enter text" />
    </DemoFrame>
  ),
  "input-field": () => (
    <TypedField
      label="Username"
      placeholder="Enter your username"
      description="Choose a unique username for your account."
    />
  ),
  "input-fieldgroup": InputGroupFields,
  "input-form": InputForm,
  "input-disabled": () => (
    <TypedField
      label="Email"
      placeholder="Email"
      disabled
      description="This field is currently disabled."
    />
  ),
  "input-invalid": () => (
    <TypedField
      label="Invalid Input"
      placeholder="Error"
      invalid
      description="This field contains validation errors."
    />
  ),
  "input-inline": () => (
    <DemoFrame width={320}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <V.Input aria-label="Search" placeholder="Search..." />
        </View>
        <V.Button variant="default">Search</V.Button>
      </View>
    </DemoFrame>
  ),
  "input-grid": () => (
    <DemoFrame width={384}>
      <View style={{ flexDirection: "row", gap: 16 }}>
        {[
          ["First Name", "Jordan"],
          ["Last Name", "Lee"],
        ].map(([label, placeholder]) => (
          <View key={label} style={{ flex: 1 }}>
            <ExampleField label={label} placeholder={placeholder} />
          </View>
        ))}
      </View>
    </DemoFrame>
  ),
  "input-required": () => (
    <TypedField
      label="Required Field"
      placeholder="This field is required"
      required
      description="This field must be filled out."
    />
  ),
  "input-badge": () => (
    <TypedField
      label="Webhook URL"
      placeholder="https://api.example.com/webhook"
      badge="Beta"
      input={{ keyboardType: "url" }}
    />
  ),
  "input-input-group": () => (
    <DemoFrame width={320}>
      <V.Field>
        <V.FieldLabel>Website URL</V.FieldLabel>
        <V.InputGroup>
          <V.InputGroupInput placeholder="example.com" />
          <V.InputGroupAddon>{<Hint>https://</Hint>}</V.InputGroupAddon>
          <V.InputGroupAddon align="inline-end">
            <DemoIcon name="Info" muted />
          </V.InputGroupAddon>
        </V.InputGroup>
      </V.Field>
    </DemoFrame>
  ),
  "input-button-group": () => (
    <DemoFrame width={320}>
      <FieldBox label="Search">
        <View style={{ flexDirection: "row" }}>
          <View style={{ flex: 1 }}>
            <V.Input
              aria-label="Search"
              placeholder="Type to search..."
              style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
            />
          </View>
          <V.Button
            variant="outline"
            style={{
              marginLeft: -1,
              borderTopLeftRadius: 0,
              borderBottomLeftRadius: 0,
            }}
          >
            Search
          </V.Button>
        </View>
      </FieldBox>
    </DemoFrame>
  ),
  "textarea-field": () => (
    <TypedField
      multiline
      label="Message"
      placeholder="Type your message here."
      description="Enter your message below."
      before
    />
  ),
  "textarea-disabled": () => (
    <TypedField
      multiline
      label="Message"
      placeholder="Type your message here."
      disabled
    />
  ),
  "textarea-invalid": () => (
    <TypedField
      multiline
      label="Message"
      placeholder="Type your message here."
      invalid
      description="Please enter a valid message."
    />
  ),
  "textarea-button": TextareaButton,
  "checkbox-basic": () => (
    <DemoRow>
      <Check label={agreement} />
    </DemoRow>
  ),
  "checkbox-description": () => (
    <DemoFrame width={288}>
      <Check
        start
        label={agreement}
        description="By clicking this checkbox, you agree to the terms and conditions."
      />
    </DemoFrame>
  ),
  "checkbox-disabled": () => (
    <DemoRow>
      <Check label="Enable notifications" disabled />
    </DemoRow>
  ),
  "checkbox-invalid": () => (
    <DemoRow>
      <Check label={agreement} aria-invalid />
    </DemoRow>
  ),
  "checkbox-group": () => <DesktopChecks />,
  "radio-group-description": () => (
    <Radio
      label="Density"
      start="comfortable"
      options={[
        {
          value: "default",
          label: "Default",
          description: "Standard spacing for most use cases.",
        },
        {
          value: "comfortable",
          label: "Comfortable",
          description: "More space between elements.",
        },
        {
          value: "compact",
          label: "Compact",
          description: "Minimal spacing for dense layouts.",
        },
      ]}
    />
  ),
  "radio-group-choice-card": () => (
    <Radio
      label="Plan"
      start="plus"
      cards
      options={[
        {
          value: "plus",
          label: "Plus",
          description: "For individuals and small teams.",
        },
        { value: "pro", label: "Pro", description: "For growing businesses." },
        {
          value: "enterprise",
          label: "Enterprise",
          description: "For large teams and enterprises.",
        },
      ]}
    />
  ),
  "radio-group-fieldset": PlanSet,
  "radio-group-disabled": () => (
    <Radio
      label="Options"
      start="option2"
      options={[
        { value: "option1", label: "Disabled", disabled: true },
        { value: "option2", label: "Option 2" },
        { value: "option3", label: "Option 3" },
      ]}
    />
  ),
  "radio-group-invalid": () => (
    <Radio
      label="Notification Preferences"
      legend
      start="email"
      invalid
      detail="Choose how you want to receive notifications."
      options={[
        { value: "email", label: "Email only" },
        { value: "sms", label: "SMS only" },
        { value: "both", label: "Both Email & SMS" },
      ]}
    />
  ),
  "switch-description": () => (
    <DemoFrame width={384}>
      <ToggleSwitch trailing label={devices} description={focusDetail} />
    </DemoFrame>
  ),
  "switch-choice-card": () => (
    <DemoFrame width={384} gap={12}>
      <ToggleSwitch card trailing label={devices} description={focusDetail} />
      <ToggleSwitch
        card
        trailing
        label="Enable notifications"
        description="Receive notifications when focus mode is enabled or disabled."
        start
      />
    </DemoFrame>
  ),
  "switch-invalid": () => (
    <DemoFrame width={384}>
      <ToggleSwitch
        trailing
        aria-invalid
        label={agreement}
        description="You must accept the terms and conditions to continue."
      />
    </DemoFrame>
  ),
  "switch-disabled": () => (
    <DemoRow>
      <ToggleSwitch disabled label="Disabled" />
    </DemoRow>
  ),
  "switch-sizes": () => (
    <DemoFrame width={160} gap={16}>
      <ToggleSwitch label="Small" size="sm" />
      <ToggleSwitch label="Default" />
    </DemoFrame>
  ),
  "field-choice-card": () => (
    <Radio
      label="Compute Environment"
      width={320}
      legend
      detail="Select the compute environment for your cluster."
      start="kubernetes"
      cards
      options={[
        {
          value: "kubernetes",
          label: "Kubernetes",
          description: "Run GPU workloads on a K8s configured cluster.",
        },
        {
          value: "vm",
          label: "Virtual Machine",
          description: "Access a VM configured cluster to run GPU workloads.",
        },
      ]}
    />
  ),
  "field-fieldset": () => (
    <DemoFrame width={384} gap={24}>
      <View style={{ gap: 6 }}>
        <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
          Address Information
        </V.Text>
        <Hint>We need your address to deliver your order.</Hint>
      </View>
      <ExampleField label="Street Address" placeholder="123 Main St" />
      <View style={{ flexDirection: "row", gap: 16 }}>
        <View style={{ flex: 1 }}>
          <ExampleField label="City" placeholder="New York" />
        </View>
        <View style={{ flex: 1 }}>
          <ExampleField label="Postal Code" placeholder="90502" />
        </View>
      </View>
    </DemoFrame>
  ),
  "field-input": () => (
    <DemoFrame width={320} gap={20}>
      <ExampleField
        label="Username"
        placeholder="Max Leiter"
        description="Choose a unique username for your account."
      />
      <ExampleField
        label="Password"
        placeholder="••••••••"
        description="Must be at least 8 characters long."
        before
        input={{ secureTextEntry: true }}
      />
    </DemoFrame>
  ),
  "field-textarea": () => (
    <TypedField
      multiline
      label="Feedback"
      placeholder="Your feedback helps us improve..."
      description="Share your thoughts about our service."
    />
  ),
  "field-checkbox": () => <DesktopChecks sync />,
  "field-switch": () => (
    <DemoRow>
      <ToggleSwitch trailing label="Multi-factor authentication" />
    </DemoRow>
  ),
  "field-radio": PlanSet,
}

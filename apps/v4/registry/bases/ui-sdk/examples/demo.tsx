"use client"

import * as React from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  CaretDownIcon,
  CaretRightIcon,
  CaretUpIcon,
  CheckIcon,
  CopyIcon,
  DotsThreeIcon,
  GearIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusIcon,
  ShareIcon,
  SpinnerIcon,
  TrashIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/ssr"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/bases/ui-sdk/ui/alert-dialog"
import { Badge } from "@/registry/bases/ui-sdk/ui/badge"
import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { ButtonGroup } from "@/registry/bases/ui-sdk/ui/button-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/bases/ui-sdk/ui/card"
import { Checkbox } from "@/registry/bases/ui-sdk/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/bases/ui-sdk/ui/dropdown-menu"
import { Field, FieldGroup } from "@/registry/bases/ui-sdk/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/bases/ui-sdk/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/registry/bases/ui-sdk/ui/item"
import {
  RadioGroup,
  RadioGroupItem,
} from "@/registry/bases/ui-sdk/ui/radio-group"
import { Slider } from "@/registry/bases/ui-sdk/ui/slider"
import { Switch } from "@/registry/bases/ui-sdk/ui/switch"
import { Textarea } from "@/registry/bases/ui-sdk/ui/textarea"

export function Demo() {
  const [sliderValue, setSliderValue] = React.useState<number[]>([500])
  const handleSliderValueChange = React.useCallback(
    (value: number | readonly number[]) => {
      if (typeof value === "number") {
        setSliderValue([value])
      } else {
        setSliderValue([...value])
      }
    },
    []
  )

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted p-4 sm:p-6 lg:p-12 dark:bg-background">
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Style Overview</CardTitle>
              <CardDescription className="line-clamp-2">
                Designers love packing quirky glyphs into test phrases. This is
                a preview of the typography styles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-6 gap-3">
                {[
                  "--background",
                  "--foreground",
                  "--primary",
                  "--secondary",
                  "--muted",
                  "--accent",
                  "--border",
                  "--chart-1",
                  "--chart-2",
                  "--chart-3",
                  "--chart-4",
                  "--chart-5",
                ].map((variant) => (
                  <div
                    key={variant}
                    className="flex flex-col flex-wrap items-center gap-2"
                  >
                    <div
                      className="relative aspect-square w-full rounded-lg bg-(--color) after:absolute after:inset-0 after:rounded-lg after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten"
                      style={
                        {
                          "--color": `var(${variant})`,
                        } as React.CSSProperties
                      }
                    />
                    <div className="hidden max-w-14 truncate font-mono text-[0.60rem] md:block">
                      {variant}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="grid grid-cols-8 place-items-center gap-4">
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <CopyIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <WarningCircleIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <TrashIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <ShareIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <BagIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <DotsThreeIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <SpinnerIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <PlusIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <MinusIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <ArrowLeftIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <ArrowRightIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <CheckIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <CaretDownIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <CaretRightIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <MagnifyingGlassIcon />
                </Card>
                <Card className="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <GearIcon />
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card className="w-full">
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  <Button>Button</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </div>
                <Item variant="outline">
                  <ItemContent>
                    <ItemTitle>Two-factor authentication</ItemTitle>
                    <ItemDescription className="text-pretty xl:hidden 2xl:block">
                      Verify via email or phone number.
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions className="hidden md:flex">
                    <Button size="sm" variant="secondary">
                      Enable
                    </Button>
                  </ItemActions>
                </Item>
              </div>
              <Slider
                value={sliderValue}
                onValueChange={handleSliderValueChange}
                max={1000}
                min={0}
                step={10}
                className="flex-1"
                aria-label="Slider"
              />
              <FieldGroup>
                <Field>
                  <InputGroup>
                    <InputGroupInput placeholder="Name" />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>
                        <MagnifyingGlassIcon />
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
                <Field className="flex-1">
                  <Textarea placeholder="Message" className="resize-none" />
                </Field>
              </FieldGroup>
              <div className="flex items-center gap-2">
                <div className="flex gap-2">
                  <Badge>Badge</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="outline">Outline</Badge>
                </div>
                <RadioGroup
                  defaultValue="apple"
                  className="ml-auto flex w-fit gap-3"
                >
                  <RadioGroupItem aria-label="Apple" value="apple" />
                  <RadioGroupItem aria-label="Banana" value="banana" />
                </RadioGroup>
                <div className="flex gap-3">
                  <Checkbox aria-label="First option" defaultChecked />
                  <Checkbox aria-label="Second option" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <AlertDialog>
                  <AlertDialogTrigger render={<Button variant="outline" />}>
                    <span className="hidden md:block">Alert Dialog</span>
                    <span className="block md:hidden">Dialog</span>
                  </AlertDialogTrigger>
                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Allow accessory to connect?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Do you want to allow the USB accessory to connect to
                        this device and your data?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Don&apos;t allow</AlertDialogCancel>
                      <AlertDialogAction>Allow</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <ButtonGroup>
                  <Button variant="outline">Button Group</Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label="More options"
                      render={<Button variant="outline" size="icon" />}
                    >
                      <CaretUpIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      side="top"
                      className="w-fit"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                        <DropdownMenuItem>Mute Conversation</DropdownMenuItem>
                        <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                        <DropdownMenuItem>Block User</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Conversation</DropdownMenuLabel>
                        <DropdownMenuItem>Share Conversation</DropdownMenuItem>
                        <DropdownMenuItem>Copy Conversation</DropdownMenuItem>
                        <DropdownMenuItem>Report Conversation</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem variant="destructive">
                          Delete Conversation
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ButtonGroup>
                <Switch
                  aria-label="Enable option"
                  defaultChecked
                  className="ml-auto"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

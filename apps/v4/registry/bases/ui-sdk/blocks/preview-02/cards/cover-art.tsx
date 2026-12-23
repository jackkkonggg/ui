import { ImageIcon } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/registry/bases/ui-sdk/ui/card"
import { Input } from "@/registry/bases/ui-sdk/ui/input"
import { Item } from "@/registry/bases/ui-sdk/ui/item"
import { Label } from "@/registry/bases/ui-sdk/ui/label"

export function CoverArt() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <Label
          htmlFor="cover-art"
          data-vega-type="stamp"
          className="text-center text-xs font-normal tracking-wider text-muted-foreground"
        >
          Cover Art
        </Label>
        <Item className="aspect-square" variant="outline">
          <Label
            htmlFor="cover-art"
            className="flex size-full cursor-pointer items-center justify-center"
          >
            <ImageIcon className="size-10 text-muted-foreground/50" />
          </Label>
        </Item>
        <Input
          id="cover-art"
          type="file"
          accept="image/jpeg,image/png"
          className="sr-only"
        />
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          variant="secondary"
          className="w-full"
          render={<Label htmlFor="cover-art" className="cursor-pointer" />}
        >
          Upload Artwork
        </Button>
        <CardDescription className="text-center text-xs">
          Minimum 3000 × 3000px
          <br />
          JPEG or PNG only
        </CardDescription>
      </CardFooter>
    </Card>
  )
}

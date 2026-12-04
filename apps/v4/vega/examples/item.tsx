import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Television } from "@phosphor-icons/react/dist/ssr/Television";
import { Button } from "../ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../ui/item";

export default function ItemDemo() {
  return (
    <ItemGroup data-part-demo="">
      <Item variant="outline">
        <ItemMedia variant="icon">
          <Television />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Living room TV</ItemTitle>
          <ItemDescription>Signed in since March. Last watched Severance yesterday.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">Sign out</Button>
        </ItemActions>
      </Item>
      <Item variant="muted" density="sm" render={<a href="#" />}>
        <ItemMedia variant="icon">
          <DownloadSimple />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>3 downloads ready to watch</ItemTitle>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}

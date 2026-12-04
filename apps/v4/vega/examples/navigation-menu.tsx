import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "../ui/navigation-menu";

const browse = [
  { title: "Movies", description: "New releases, classics and everything between." },
  { title: "Series", description: "Whole seasons, and what's airing this week." },
  { title: "Documentaries", description: "True stories, from nature to true crime." },
];

const collections = [
  { title: "Award winners", description: "Every Best Picture since 1990." },
  { title: "Directors", description: "Villeneuve, Bong, Gerwig and more." },
  { title: "Leaving soon", description: "Watch these before the end of the month." },
  { title: "Four hours or less", description: "Limited series you can finish tonight." },
];

export default function NavigationMenuDemo() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="browse">
          <NavigationMenuTrigger>
            Browse
            <CaretDown />
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul>
              {browse.map((page) => (
                <li key={page.title}>
                  <NavigationMenuLink href="#">
                    <span>{page.title}</span>
                    <span>{page.description}</span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="collections">
          <NavigationMenuTrigger>
            Collections
            <CaretDown />
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul data-columns="2">
              {collections.map((page) => (
                <li key={page.title}>
                  <NavigationMenuLink href="#">
                    <span>{page.title}</span>
                    <span>{page.description}</span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#">Live TV</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={8} />
    </NavigationMenu>
  );
}

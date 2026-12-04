import { Avatar, AvatarFallback } from "../ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../ui/hover-card";

export default function HoverCardDemo() {
  return (
    <div>
      Directed by{" "}
      <HoverCard>
        <HoverCardTrigger href="#denis-villeneuve">Denis Villeneuve</HoverCardTrigger>
        <HoverCardContent>
          <div data-slot="row">
            <Avatar>
              <AvatarFallback>DV</AvatarFallback>
            </Avatar>
            <div data-slot="stack">
              <strong>Denis Villeneuve</strong>
              <span>Director of Arrival, Sicario and Dune. 14 titles on Vega.</span>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

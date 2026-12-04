import { Stat, StatDescription, StatGroup, StatLabel, StatUnit, StatValue } from "../ui/stat";

export default function StatDemo() {
  return (
    <StatGroup data-part-demo="stat">
      <Stat>
        <StatLabel>Routing</StatLabel>
        <StatValue>
          4<StatUnit>of 5 accounts</StatUnit>
        </StatValue>
        <StatDescription>1 paused · 1 sign-in unconfirmed</StatDescription>
      </Stat>
      <Stat render={<a href="#" />}>
        <StatLabel>Tightest window</StatLabel>
        <StatValue tone="warning">
          15%<StatUnit>left</StatUnit>
        </StatValue>
        <StatDescription>Claude · Work · 7-day · resets in 26m</StatDescription>
      </Stat>
      <Stat>
        <StatLabel>Requests · 3h 20m</StatLabel>
        <StatValue>123</StatValue>
        <StatDescription>3 failed · p50 4.2s</StatDescription>
      </Stat>
      <Stat>
        <StatLabel>API-equivalent today</StatLabel>
        <StatValue>$8.92</StatValue>
        <StatDescription>123 of 123 requests priced</StatDescription>
      </Stat>
    </StatGroup>
  );
}

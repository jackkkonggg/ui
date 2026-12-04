import { Sparkline } from "../ui/sparkline";
import { Stat, StatGroup, StatLabel, StatUnit, StatValue } from "../ui/stat";

export default function SparklineDemo() {
  return (
    <StatGroup data-part-demo="wide">
      <Stat>
        <StatLabel>Request rate</StatLabel>
        <StatValue>84<StatUnit>req/s</StatUnit></StatValue>
        <Sparkline label="Requests per second in the last hour" values={[42, 48, 44, 55, 53, 67, 64, 79, 72, 82, 77, 84]} />
      </Stat>
      <Stat>
        <StatLabel>Median latency</StatLabel>
        <StatValue>21<StatUnit>ms</StatUnit></StatValue>
        <Sparkline label="Median latency in milliseconds in the last hour" values={[36, 35, 38, 30, 31, 26, 32, 28, 26, 24, 25, 21]} />
      </Stat>
    </StatGroup>
  );
}

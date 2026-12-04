import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "../ui/tabs";

export default function TabsDemo() {
  return (
    <Tabs defaultValue="overview" style={{ width: "min(28rem, 100%)" }}>
      <TabsList aria-label="Title details">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="episodes">Episodes</TabsTab>
        <TabsTab value="cast">Cast</TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">
        A linguist is recruited to decode the language of visitors who arrive in twelve ships.
      </TabsPanel>
      <TabsPanel value="episodes">Season 1 · 8 episodes. You stopped 14 minutes into episode 3.</TabsPanel>
      <TabsPanel value="cast">Amy Adams, Jeremy Renner and Forest Whitaker.</TabsPanel>
    </Tabs>
  );
}

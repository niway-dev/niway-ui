import * as stylex from "@stylexjs/stylex";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space6 },
});

export default function TabsDemo() {
  return (
    <div {...stylex.props(styles.stack)}>
      <Tabs defaultValue="account">
        <TabsList aria-label="Settings">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="team" disabled>
            Team
          </TabsTrigger>
        </TabsList>
        <TabsContent value="account">Name, email and password.</TabsContent>
        <TabsContent value="billing">Cards and invoices.</TabsContent>
        <TabsContent value="team">Members and roles.</TabsContent>
      </Tabs>
      <Tabs defaultValue="open">
        <TabsList aria-label="Issues" variant="line">
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
        </TabsList>
        <TabsContent value="open">12 open issues.</TabsContent>
        <TabsContent value="closed">48 closed issues.</TabsContent>
      </Tabs>
    </div>
  );
}

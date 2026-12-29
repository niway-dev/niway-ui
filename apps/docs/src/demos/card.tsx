import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const styles = stylex.create({
  card: { maxWidth: 360 },
  heading: { font: "inherit", margin: 0 },
  text: { margin: 0 },
});

export default function CardDemo() {
  const [following, setFollowing] = useState(false);

  return (
    <Card style={styles.card}>
      <CardHeader>
        <CardTitle>
          <h2 {...stylex.props(styles.heading)}>Weekly report</h2>
        </CardTitle>
        <CardDescription>Sent every Monday morning.</CardDescription>
        <CardAction>
          <Badge variant="secondary">Beta</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p {...stylex.props(styles.text)}>A summary of what shipped and what is still open.</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" aria-pressed={following} onClick={() => setFollowing(!following)}>
          {following ? "Following" : "Follow"}
        </Button>
      </CardFooter>
    </Card>
  );
}

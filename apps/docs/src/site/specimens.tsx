/*
 * A small, still picture of each component for the style strip. The demos are
 * too wide to read at that size; an overlay is drawn as its open surface.
 */
import * as stylex from "@stylexjs/stylex";
import { CircleAlertIcon, InboxIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Alert, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { colors, layout, radius, shadows, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", gap: layout.space2 },
  stack: { display: "flex", flexDirection: "column", gap: layout.space2, width: 116 },
  surface: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderStyle: layout.cardBorderStyle,
    borderWidth: layout.cardBorderWidth,
    boxShadow: shadows.card,
    color: colors.cardForeground,
    display: "flex",
    flexDirection: "column",
    gap: layout.space2,
    padding: layout.space3,
    width: 124,
  },
  title: {
    fontFamily: typography.fontTitle,
    fontSize: 14,
    fontWeight: typography.weightTitle,
    letterSpacing: typography.titleLetterSpacing,
    lineHeight: "18px",
    textTransform: typography.titleTransform,
  },
  option: { borderRadius: radius.sm, fontSize: 13, paddingInline: layout.space2 },
  picked: { backgroundColor: colors.accent, color: colors.accentForeground },
  tip: {
    backgroundColor: colors.foreground,
    borderRadius: radius.md,
    color: colors.background,
    fontSize: 13,
    paddingBlock: layout.space1,
    paddingInline: layout.space3,
  },
  bars: { alignItems: "flex-end", display: "flex", gap: layout.space2, height: 64 },
  bar: (height: number, color: string) => ({
    backgroundColor: color,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    height,
    width: 20,
  }),
  line: { backgroundColor: colors.border, height: 1 },
  round: { borderRadius: radius.full, height: 32, width: 32 },
  text: { height: 10 },
});

const title = (text: string) => <span {...stylex.props(styles.title)}>{text}</span>;

const modal = (
  <div {...stylex.props(styles.surface)}>
    {title("Edit profile")}
    <Button size="sm">Save</Button>
  </div>
);
const menu = (
  <div {...stylex.props(styles.surface)}>
    <span {...stylex.props(styles.option, styles.picked)}>Profile</span>
    <span {...stylex.props(styles.option)}>Settings</span>
  </div>
);
const field = (
  <div {...stylex.props(styles.stack)}>
    {title("Email")}
    <Input defaultValue="ada@" />
  </div>
);
const list = (
  <div {...stylex.props(styles.stack)}>
    {title("Section")}
    <span {...stylex.props(styles.line)} />
    {title("Section")}
  </div>
);

const specimens: Record<string, ReactNode> = {
  button: <Button>Button</Button>,
  "dropdown-menu": menu,
  select: menu,
  combobox: menu,
  "drawer-select": menu,
  input: field,
  textarea: field,
  field,
  label: title("Label"),
  checkbox: (
    <div {...stylex.props(styles.row)}>
      <Checkbox defaultChecked />
      <Checkbox />
    </div>
  ),
  switch: <Switch defaultChecked />,
  dialog: modal,
  "alert-dialog": modal,
  sheet: modal,
  drawer: modal,
  popover: modal,
  tooltip: <span {...stylex.props(styles.tip)}>Tooltip</span>,
  alert: (
    <Alert style={styles.stack}>
      <CircleAlertIcon />
      <AlertTitle>Heads up</AlertTitle>
    </Alert>
  ),
  toast: <div {...stylex.props(styles.surface)}>{title("Saved")}</div>,
  progress: (
    <div {...stylex.props(styles.stack)}>
      <Progress value={65} />
    </div>
  ),
  spinner: <Spinner size={32} />,
  skeleton: (
    <div {...stylex.props(styles.stack)}>
      <Skeleton style={styles.round} />
      <Skeleton style={styles.text} />
    </div>
  ),
  empty: (
    <div {...stylex.props(styles.surface)}>
      <InboxIcon size={22} />
      {title("No items")}
    </div>
  ),
  card: (
    <div {...stylex.props(styles.surface)}>
      {title("Card")}
      <Button size="sm">Open</Button>
    </div>
  ),
  badge: <Badge>Badge</Badge>,
  avatar: (
    <Avatar size="lg">
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
  chart: (
    <div {...stylex.props(styles.bars)}>
      <span {...stylex.props(styles.bar(32, colors.chart1))} />
      <span {...stylex.props(styles.bar(60, colors.chart2))} />
      <span {...stylex.props(styles.bar(44, colors.chart3))} />
    </div>
  ),
  table: list,
  separator: list,
  accordion: list,
  tabs: (
    <Tabs defaultValue="a">
      <TabsList>
        <TabsTrigger value="a">One</TabsTrigger>
        <TabsTrigger value="b">Two</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
  steps: (
    <div {...stylex.props(styles.row)}>
      <Badge>1</Badge>
      <Badge variant="outline">2</Badge>
    </div>
  ),
  breadcrumb: title("Home / Docs"),
  pagination: (
    <div {...stylex.props(styles.row)}>
      <Button size="sm">1</Button>
      <Button size="sm" variant="outline">
        2
      </Button>
    </div>
  ),
};

export function Specimen({ name }: { name: string }) {
  return specimens[name] ?? <Button>Button</Button>;
}

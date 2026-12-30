/*
 * A small, still picture of each component for the style strip. The demos are
 * too wide to read at that size; an overlay is drawn as its open surface.
 */
import * as stylex from "@stylexjs/stylex";
import { CircleAlertIcon, CircleCheckIcon, InboxIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Alert, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { colors, layout, radius, shadows, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", gap: layout.space2 },
  stack: { display: "flex", flexDirection: "column", gap: layout.space2, width: 116 },
  alert: { width: 116 },
  choices: { flexDirection: "row" },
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
  // The floating surfaces, with the values of `lib/popup`: a theme draws them
  // unlike a card.
  popup: {
    backdropFilter: layout.surfaceFilter,
    backgroundColor: colors.popover,
    borderColor: colors.border,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    color: colors.popoverForeground,
    display: "flex",
    flexDirection: "column",
    gap: layout.space2,
    padding: layout.space3,
    width: 124,
  },
  menuShape: { borderRadius: radius.lg, boxShadow: shadows.lg },
  dialogShape: { borderRadius: radius.xl, boxShadow: shadows.dialog },
  // A toast is the popup surface, border included, with these on top.
  toast: {
    alignItems: "center",
    backgroundColor: colors.toastBackground,
    borderRadius: radius.lg,
    boxShadow: shadows.toast,
    color: colors.toastForeground,
    flexDirection: "row",
    fontSize: 13,
    fontWeight: 500,
    gap: 10,
    lineHeight: "18px",
    minHeight: 44,
    paddingBlock: 10,
    paddingInline: 14,
    width: "auto",
  },
  toastIcon: { color: colors.toastIconSuccess, flexShrink: 0 },
  option: { borderRadius: radius.sm, fontSize: 13, paddingInline: layout.space2 },
  picked: { backgroundColor: colors.accent, color: colors.accentForeground },
  // The values of `tooltip`, arrow included (0px unless a theme sets one).
  tip: {
    backgroundColor: colors.foreground,
    borderColor: { default: "transparent", "@media (forced-colors: active)": "CanvasText" },
    borderRadius: radius.tooltip,
    borderStyle: "solid",
    borderWidth: { default: 0, "@media (forced-colors: active)": 1 },
    color: colors.background,
    fontSize: typography.sizeTooltip,
    lineHeight: typography.lineHeightTooltip,
    paddingBlock: layout.tooltipPaddingBlock,
    paddingInline: layout.tooltipPaddingInline,
    position: "relative",
  },
  tipArrow: {
    color: { default: colors.foreground, "@media (forced-colors: active)": "CanvasText" },
    display: "block",
    fill: "currentColor",
    height: layout.tooltipArrowSize,
    left: "50%",
    position: "absolute",
    top: "100%",
    transform: "translateX(-50%)",
    width: `calc(2 * ${layout.tooltipArrowSize})`,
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

const form = (
  <>
    {title("Edit profile")}
    <Button size="sm">Save</Button>
  </>
);
const modal = <div {...stylex.props(styles.popup, styles.dialogShape)}>{form}</div>;
const menu = (
  <div {...stylex.props(styles.popup, styles.menuShape)}>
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
  "input-group": (
    <div {...stylex.props(styles.stack)}>
      <InputGroup>
        <InputGroupAddon variant="cell">$</InputGroupAddon>
        <InputGroupInput aria-label="Amount" defaultValue="6.00" />
      </InputGroup>
    </div>
  ),
  kbd: <Kbd>⌘K</Kbd>,
  textarea: field,
  field,
  label: title("Label"),
  checkbox: (
    <div {...stylex.props(styles.row)}>
      <Checkbox defaultChecked />
      <Checkbox />
    </div>
  ),
  "radio-group": (
    <RadioGroup aria-label="Plan" defaultValue="a" style={styles.choices}>
      <RadioGroupItem aria-label="A" value="a" />
      <RadioGroupItem aria-label="B" value="b" />
    </RadioGroup>
  ),
  slider: (
    <div {...stylex.props(styles.stack)}>
      <Slider aria-label="Volume" defaultValue={65} />
    </div>
  ),
  switch: <Switch defaultChecked />,
  dialog: modal,
  "alert-dialog": modal,
  sheet: modal,
  drawer: modal,
  // A popover is not modal: it takes the shape and shadow of a menu.
  popover: <div {...stylex.props(styles.popup, styles.menuShape)}>{form}</div>,
  tooltip: (
    <span {...stylex.props(styles.tip)}>
      Tooltip
      <svg
        aria-hidden="true"
        viewBox="0 0 16 8"
        preserveAspectRatio="none"
        {...stylex.props(styles.tipArrow)}
      >
        <path d="M0 0H16L8 8Z" />
      </svg>
    </span>
  ),
  alert: (
    <Alert style={styles.alert}>
      <CircleAlertIcon />
      <AlertTitle>Heads up</AlertTitle>
    </Alert>
  ),
  toast: (
    <div {...stylex.props(styles.popup, styles.toast)}>
      <CircleCheckIcon size={16} aria-hidden="true" {...stylex.props(styles.toastIcon)} />
      Saved
    </div>
  ),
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

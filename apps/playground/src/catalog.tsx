/*
 * The display and disclosure components: one section each, with the states the
 * e2e specs and screenshots read.
 */
import { DirectionProvider } from "@base-ui/react/direction-provider";
import * as stylex from "@stylexjs/stylex";
import { BookmarkIcon, CircleAlertIcon, InfoIcon, Share2Icon, TrashIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  chartAxisProps,
  chartCursorProps,
  chartGridProps,
  chartMarkProps,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@/components/ui/sheet";
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { colors, layout, radius, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  section: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    color: colors.cardForeground,
    display: "flex",
    flexDirection: "column",
    fontFamily: typography.fontSans,
    gap: layout.space3,
    padding: layout.space4,
  },
  title: { fontSize: 14, fontWeight: 600, lineHeight: "20px", margin: 0 },
  row: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space3,
  },
  across: {
    flexDirection: "row",
  },
  tooltipEdges: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space3,
    justifyContent: "flex-end",
  },
  tooltipRtl: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space3,
    justifyContent: "center",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space3,
    maxWidth: 360,
  },
  text: { fontSize: 13, lineHeight: "20px", margin: 0 },
  shortChart: { aspectRatio: "auto", height: 160 },
});

// An inline picture, so the page makes no image request.
const portrait =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%232563eb'/%3E%3Ccircle cx='20' cy='15' r='7' fill='white'/%3E%3Ccircle cx='20' cy='40' r='14' fill='white'/%3E%3C/svg%3E";

const people = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds"];

const toolGroups = [
  { value: "Editors", items: ["Vim", "Zed"] },
  { value: "Runtimes", items: ["Bun", "Deno", "Node"] },
];

const statuses = [
  { label: "Any status", value: "any" },
  { label: "Open", value: "open" },
  { label: "Closed", value: "closed" },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section {...stylex.props(styles.section)} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} {...stylex.props(styles.title)}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function SwitchSection() {
  const [on, setOn] = useState(false);
  return (
    <Section id="switch" title="Switch">
      <div {...stylex.props(styles.column)}>
        <Field orientation="horizontal">
          <Switch checked={on} onCheckedChange={setOn} />
          <FieldLabel>Push notifications</FieldLabel>
        </Field>
        <p {...stylex.props(styles.text)} data-testid="switch-state">
          {on ? "on" : "off"}
        </p>
        <div {...stylex.props(styles.row)}>
          <Switch aria-label="Checked switch" defaultChecked />
          <Switch aria-label="Small switch" size="sm" />
          <Switch aria-label="Small checked switch" size="sm" defaultChecked />
          <Switch aria-label="Disabled switch" disabled />
          <Switch aria-label="Disabled checked switch" disabled defaultChecked />
          <Switch aria-label="Invalid switch" aria-invalid="true" />
          <Switch aria-label="Invalid checked switch" aria-invalid="true" defaultChecked />
        </div>
      </div>
    </Section>
  );
}

function RadioGroupSection() {
  return (
    <Section id="radio-group" title="Radio group">
      <div {...stylex.props(styles.column)}>
        <RadioGroup aria-label="Plan" defaultValue="free">
          <Label style={styles.row}>
            <RadioGroupItem value="free" />
            Free
          </Label>
          <Label style={styles.row}>
            <RadioGroupItem value="team" />
            Team
          </Label>
          <Label style={styles.row}>
            <RadioGroupItem value="enterprise" disabled />
            Enterprise
          </Label>
        </RadioGroup>
        <RadioGroup
          aria-label="Radio states"
          defaultValue="invalid"
          style={[styles.row, styles.across]}
        >
          <RadioGroupItem value="default" aria-label="Unchecked radio" />
          <RadioGroupItem value="invalid" aria-label="Invalid checked radio" aria-invalid="true" />
          <RadioGroupItem value="unchecked" aria-label="Invalid radio" aria-invalid="true" />
          <RadioGroupItem
            value="locked"
            aria-label="Disabled invalid radio"
            aria-invalid="true"
            disabled
          />
        </RadioGroup>
        <RadioGroup aria-label="Locked plan" defaultValue="on" disabled>
          <Label style={styles.row}>
            <RadioGroupItem value="on" />
            Disabled checked radio
          </Label>
        </RadioGroup>
      </div>
    </Section>
  );
}

const price: Intl.NumberFormatOptions = {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
};

function SliderSection() {
  return (
    <Section id="slider" title="Slider">
      <div {...stylex.props(styles.column)}>
        <Slider aria-label="Volume" defaultValue={40} />
        <Slider
          defaultValue={[20, 80]}
          format={price}
          locale="en-US"
          thumbLabels={["Lowest value", "Highest value"]}
        >
          <SliderLabel>Price</SliderLabel>
          <SliderValue />
        </Slider>
        <Slider aria-label="Disabled slider" defaultValue={60} disabled />
        <Slider aria-label="Invalid slider" defaultValue={30} aria-invalid="true" />
        <Slider
          aria-label="Disabled invalid slider"
          defaultValue={70}
          aria-invalid="true"
          disabled
        />
        <DirectionProvider direction="rtl">
          <div dir="rtl" {...stylex.props(styles.column)}>
            <Slider aria-label="Right to left slider" defaultValue={25} />
            <Slider
              defaultValue={[10, 40]}
              thumbLabels={["Right to left from", "Right to left to"]}
            />
          </div>
        </DirectionProvider>
        <Slider aria-label="Level" defaultValue={50} orientation="vertical" />
      </div>
    </Section>
  );
}

function InputGroupSection() {
  return (
    <Section id="input-group" title="Input group">
      <div {...stylex.props(styles.column)}>
        <InputGroup>
          <InputGroupAddon variant="cell">$</InputGroupAddon>
          <InputGroupInput aria-label="Amount" defaultValue="6.00" />
        </InputGroup>
        <InputGroup>
          <InputGroupInput aria-label="Search" placeholder="Search" />
          <InputGroupAddon align="inline-end">
            <Kbd>⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupAddon variant="cell">https://</InputGroupAddon>
          <InputGroupInput aria-label="Locked website" defaultValue="niway.dev" readOnly />
        </InputGroup>
        <InputGroup>
          <InputGroupInput aria-label="Invalid amount" aria-invalid="true" defaultValue="abc" />
          <InputGroupAddon align="inline-end" variant="cell">
            USD
          </InputGroupAddon>
        </InputGroup>
        <InputGroup aria-disabled="true">
          <InputGroupInput aria-label="Disabled workspace" defaultValue="wachiman" disabled />
          <InputGroupAddon align="inline-end" variant="cell">
            .niway.dev
          </InputGroupAddon>
        </InputGroup>
      </div>
    </Section>
  );
}

function PopoverSection() {
  return (
    <Section id="popover" title="Popover">
      <div {...stylex.props(styles.row)}>
        <Popover>
          <PopoverTrigger render={<Button variant="outline">Open popover</Button>} />
          <PopoverContent align="start">
            <PopoverHeader>
              <PopoverTitle>Display settings</PopoverTitle>
              <PopoverDescription>Applied to this view only.</PopoverDescription>
            </PopoverHeader>
            <Input aria-label="View name" defaultValue="Board" />
            <PopoverClose render={<Button size="sm">Done</Button>} />
          </PopoverContent>
        </Popover>
      </div>
    </Section>
  );
}

const tooltipSides = ["top", "bottom", "left", "right", "inline-start", "inline-end"] as const;
const tooltipAligns = ["start", "center", "end"] as const;
const edgeTooltipText = "A tooltip wider than its trigger near the viewport edge.";

function TooltipSection() {
  return (
    <Section id="tooltip" title="Tooltip">
      <TooltipProvider delay={100}>
        <div {...stylex.props(styles.row)}>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button size="icon" variant="outline" aria-label="Bookmark">
                  <BookmarkIcon size={16} aria-hidden="true" />
                </Button>
              }
            />
            <TooltipContent>Bookmark this page</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button size="icon" variant="outline" aria-label="Share">
                  <Share2Icon size={16} aria-hidden="true" />
                </Button>
              }
            />
            <TooltipContent side="right">Share a link</TooltipContent>
          </Tooltip>
        </div>
        <div {...stylex.props(styles.tooltipEdges)}>
          {tooltipAligns.map((align) => (
            <Tooltip key={align}>
              <TooltipTrigger
                render={
                  <Button size="icon" variant="outline" aria-label={`Align ${align} tooltip`}>
                    <BookmarkIcon size={16} aria-hidden="true" />
                  </Button>
                }
              />
              <TooltipContent align={align}>{edgeTooltipText}</TooltipContent>
            </Tooltip>
          ))}
        </div>
        <div {...stylex.props(styles.row)}>
          {tooltipSides.map((side) => (
            <Tooltip key={side}>
              <TooltipTrigger
                render={
                  <Button size="sm" variant="outline" aria-label={`Side ${side} tooltip`}>
                    {side}
                  </Button>
                }
              />
              <TooltipContent side={side}>Tooltip on {side}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      <DirectionProvider direction="rtl">
        <TooltipProvider delay={100}>
          <div dir="rtl" {...stylex.props(styles.tooltipRtl)}>
            {(["inline-start", "inline-end"] as const).map((side) => (
              <Tooltip key={side}>
                <TooltipTrigger
                  render={
                    <Button size="sm" variant="outline" aria-label={`RTL side ${side} tooltip`}>
                      {side}
                    </Button>
                  }
                />
                <TooltipContent side={side}>RTL tooltip on {side}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </DirectionProvider>
    </Section>
  );
}

function ComboboxSection() {
  const chips = useComboboxAnchor();
  return (
    <Section id="combobox" title="Combobox">
      <div {...stylex.props(styles.column)}>
        <Field>
          <FieldLabel>Assignee</FieldLabel>
          <Combobox items={people}>
            <ComboboxInput placeholder="Search people" showClear />
            <ComboboxContent>
              <ComboboxEmpty>No person found.</ComboboxEmpty>
              <ComboboxList>
                {(person: string) => (
                  <ComboboxItem key={person} value={person} disabled={person === "Linus Torvalds"}>
                    {person}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Field>
          <FieldLabel>Reviewers</FieldLabel>
          <Combobox items={people} multiple defaultValue={["Ada Lovelace"]}>
            <ComboboxChips ref={chips}>
              <ComboboxValue>
                {(selected: string[]) =>
                  selected.map((person) => (
                    <ComboboxChip key={person} removeLabel={`Remove ${person}`}>
                      {person}
                    </ComboboxChip>
                  ))
                }
              </ComboboxValue>
              <ComboboxChipsInput />
            </ComboboxChips>
            <ComboboxContent anchor={chips}>
              <ComboboxEmpty>No person found.</ComboboxEmpty>
              <ComboboxList>
                {(person: string) => (
                  <ComboboxItem key={person} value={person}>
                    {person}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Field>
          <FieldLabel>Tool</FieldLabel>
          <Combobox items={toolGroups}>
            <ComboboxInput placeholder="Grouped options" />
            <ComboboxContent>
              <ComboboxEmpty>No tool found.</ComboboxEmpty>
              <ComboboxList>
                {(group: (typeof toolGroups)[number]) => (
                  <ComboboxGroup key={group.value} items={group.items}>
                    <ComboboxLabel>{group.value}</ComboboxLabel>
                    <ComboboxCollection>
                      {(tool: string) => (
                        <ComboboxItem key={tool} value={tool}>
                          {tool}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxGroup>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Field invalid>
          <FieldLabel>Owner (invalid)</FieldLabel>
          <Combobox items={people}>
            <ComboboxInput />
            <ComboboxContent>
              <ComboboxList>
                {(person: string) => (
                  <ComboboxItem key={person} value={person}>
                    {person}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldError errors={[{ message: "Pick an owner." }]} />
        </Field>
        <Field invalid>
          <FieldLabel>Watchers (invalid)</FieldLabel>
          <Combobox items={people} multiple>
            <ComboboxChips>
              <ComboboxChipsInput />
            </ComboboxChips>
          </Combobox>
        </Field>
        <Field disabled>
          <FieldLabel>Observers (disabled)</FieldLabel>
          <Combobox items={people} multiple disabled defaultValue={["Alan Turing"]}>
            <ComboboxChips>
              <ComboboxValue>
                {(selected: string[]) =>
                  selected.map((person) => <ComboboxChip key={person}>{person}</ComboboxChip>)
                }
              </ComboboxValue>
              <ComboboxChipsInput />
            </ComboboxChips>
          </Combobox>
        </Field>
        <Field>
          <FieldLabel>Archivist (read only)</FieldLabel>
          <Combobox items={people} readOnly defaultValue="Ada Lovelace">
            <ComboboxInput showClear />
          </Combobox>
        </Field>
        <Field>
          <FieldLabel>Auditors (read only)</FieldLabel>
          <Combobox items={people} multiple readOnly defaultValue={["Grace Hopper"]}>
            <ComboboxChips>
              <ComboboxValue>
                {(selected: string[]) =>
                  selected.map((person) => <ComboboxChip key={person}>{person}</ComboboxChip>)
                }
              </ComboboxValue>
              <ComboboxChipsInput />
            </ComboboxChips>
          </Combobox>
        </Field>
        <Field disabled>
          <FieldLabel>Approver (disabled)</FieldLabel>
          <Combobox items={people} disabled defaultValue="Ada Lovelace">
            <ComboboxInput showClear />
          </Combobox>
        </Field>
      </div>
    </Section>
  );
}

const sides: SheetSide[] = ["right", "left", "top", "bottom"];

function SheetSection() {
  return (
    <Section id="sheet" title="Sheet">
      <div {...stylex.props(styles.row)}>
        {sides.map((side) => (
          <Sheet key={side}>
            <SheetTrigger render={<Button variant="outline">{`Sheet from ${side}`}</Button>} />
            <SheetContent side={side}>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Narrow the list of issues.</SheetDescription>
              </SheetHeader>
              <Select items={statuses} defaultValue="any">
                <SelectTrigger aria-label="Status filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Popover>
                <PopoverTrigger render={<Button variant="secondary">Date range</Button>} />
                <PopoverContent aria-label="Date range">
                  <Input aria-label="From" placeholder="From" />
                </PopoverContent>
              </Popover>
              <Combobox items={people}>
                <ComboboxInput aria-label="Owner filter" placeholder="Any owner" />
                <ComboboxContent>
                  <ComboboxList>
                    {(person: string) => (
                      <ComboboxItem key={person} value={person}>
                        {person}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
              <SheetFooter showCloseButton closeLabel="Done" />
            </SheetContent>
          </Sheet>
        ))}
      </div>
    </Section>
  );
}

function AlertDialogSection() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(0);
  return (
    <Section id="alert-dialog" title="Alert dialog">
      <div {...stylex.props(styles.row)}>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger render={<Button variant="destructive">Open alert dialog</Button>} />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia>
                <TrashIcon size={20} aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle>Delete this project?</AlertDialogTitle>
              <AlertDialogDescription>
                Its issues and files go with it. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep project</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  setDeleted((count) => count + 1);
                  setOpen(false);
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <p {...stylex.props(styles.text)} data-testid="deleted">
          {deleted}
        </p>
      </div>
    </Section>
  );
}

function AlertSection() {
  return (
    <Section id="alert" title="Alert">
      <Alert role="note">
        <InfoIcon size={16} aria-hidden="true" />
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>The service is read-only on Sunday from 02:00 to 03:00.</AlertDescription>
      </Alert>
      <Alert variant="destructive" role="note">
        <CircleAlertIcon size={16} aria-hidden="true" />
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>The card was declined.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Update card
          </Button>
        </AlertAction>
      </Alert>
      <Alert role="note">
        <AlertDescription>Without an icon the text takes the full width.</AlertDescription>
      </Alert>
    </Section>
  );
}

function AvatarSection() {
  return (
    <Section id="avatar" title="Avatar">
      <div {...stylex.props(styles.row)}>
        <Avatar size="sm">
          <AvatarFallback>SM</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src={portrait} alt="Grace Hopper" />
          <AvatarFallback>GH</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>AL</AvatarFallback>
          <AvatarBadge role="img" aria-label="Online" />
        </Avatar>
        <AvatarGroup>
          <Avatar>
            <AvatarImage src={portrait} alt="Ada Lovelace" />
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>AT</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>LT</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      </div>
    </Section>
  );
}

function AccordionSection() {
  return (
    <Section id="accordion" title="Accordion">
      <Accordion defaultValue={["shipping"]}>
        <AccordionItem value="shipping">
          <AccordionTrigger>How long does shipping take?</AccordionTrigger>
          <AccordionContent>Orders leave within two working days.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Can I return an order?</AccordionTrigger>
          <AccordionContent>Yes, within thirty days, unused.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="gift" disabled>
          <AccordionTrigger>Gift cards (coming soon)</AccordionTrigger>
          <AccordionContent>Not available yet.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Section>
  );
}

function TabsSection() {
  return (
    <Section id="tabs" title="Tabs">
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
        <TabsContent value="team">Members.</TabsContent>
      </Tabs>
      <Tabs defaultValue="open">
        <TabsList aria-label="Issues" variant="line">
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
        </TabsList>
        <TabsContent value="open">12 open issues.</TabsContent>
        <TabsContent value="closed">48 closed issues.</TabsContent>
      </Tabs>
      <Tabs defaultValue="general" orientation="vertical">
        <TabsList aria-label="Preferences" variant="line">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>
        <TabsContent value="general">Language and time zone.</TabsContent>
        <TabsContent value="privacy">Who sees your activity.</TabsContent>
      </Tabs>
    </Section>
  );
}

const visits = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 264, mobile: 140 },
];

const visitsConfig: ChartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
};

function ChartSection() {
  return (
    <Section id="chart" title="Chart">
      <ChartContainer config={visitsConfig}>
        <BarChart data={visits} title="Visits per month">
          <CartesianGrid vertical={false} {...chartGridProps} />
          <XAxis dataKey="month" {...chartAxisProps} />
          <YAxis width={40} {...chartAxisProps} />
          <ChartTooltip content={<ChartTooltipContent />} cursor={chartCursorProps} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} {...chartMarkProps} />
          <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} {...chartMarkProps} />
        </BarChart>
      </ChartContainer>
      <ChartContainer config={visitsConfig} style={styles.shortChart}>
        <LineChart data={visits} margin={{ left: 12, right: 12 }} title="Mobile visits per month">
          <CartesianGrid vertical={false} {...chartGridProps} />
          <XAxis dataKey="month" {...chartAxisProps} />
          <ChartTooltip content={<ChartTooltipContent hideLabel />} cursor={chartCursorProps} />
          <Line dataKey="mobile" stroke="var(--color-mobile)" strokeWidth={2} />
        </LineChart>
      </ChartContainer>
    </Section>
  );
}

export function Catalog() {
  return (
    <>
      <SwitchSection />
      <RadioGroupSection />
      <SliderSection />
      <InputGroupSection />
      <PopoverSection />
      <TooltipSection />
      <ComboboxSection />
      <SheetSection />
      <AlertDialogSection />
      <AlertSection />
      <AvatarSection />
      <AccordionSection />
      <TabsSection />
      <ChartSection />
    </>
  );
}

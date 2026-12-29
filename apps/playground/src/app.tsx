import { InboxIcon, PlusIcon } from "lucide-react";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import * as stylex from "@stylexjs/stylex";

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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Toaster, toast } from "@/components/ui/toast";
import { colors, layout, radius, typography } from "@/lib/tokens.stylex";
import { Catalog } from "./catalog";
// The second theme as installed by `shadcn add`, applied only while picked.
import neobrutalismCss from "./lib/neobrutalism.css?inline";
import type { OpenState } from "./open-state";

const styles = stylex.create({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space5,
    marginInline: "auto",
    maxWidth: 960,
    padding: layout.space6,
    fontFamily: typography.fontSans,
  },
  header: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space3,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 20,
    fontWeight: 600,
    lineHeight: "28px",
    margin: 0,
  },
  section: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    color: colors.cardForeground,
    display: "flex",
    flexDirection: "column",
    gap: layout.space3,
    padding: layout.space4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    lineHeight: "20px",
    margin: 0,
  },
  row: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space2,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space2,
    maxWidth: 320,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space2,
    maxWidth: 320,
  },
  linkFeedback: {
    fontSize: 12,
    lineHeight: "16px",
  },
  limited: {
    maxHeight: 200,
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    lineHeight: "20px",
  },
  hint: {
    color: colors.mutedForeground,
    fontSize: 12,
    lineHeight: "16px",
    margin: 0,
  },
  scoped: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    display: "flex",
    flexDirection: "column",
    gap: layout.space2,
    maxWidth: 320,
    padding: layout.space4,
  },
  grid: {
    display: "grid",
    gap: layout.space4,
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  },
  formStack: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space4,
    maxWidth: 360,
    width: "100%",
  },
  checkboxRow: {
    alignItems: "center",
    display: "flex",
    gap: layout.space2,
  },
  checkboxLabel: {
    fontSize: 13,
    lineHeight: "20px",
  },
  skeletonRow: {
    alignItems: "center",
    display: "flex",
    gap: layout.space2,
  },
  skeletonAvatar: {
    borderRadius: 9999,
    flexShrink: 0,
    height: 32,
    width: 32,
  },
  skeletonGrow: {
    flexGrow: 1,
  },
  menuFeedback: {
    color: colors.mutedForeground,
    fontSize: 12,
    lineHeight: "16px",
  },
  fullWidth: {
    width: "100%",
  },
  verticalDemo: {
    alignItems: "center",
    display: "flex",
    gap: layout.space3,
    height: 32,
  },
});

const themeModes = ["light", "dark", "system"] as const;
type ThemeMode = (typeof themeModes)[number];

const brands = [
  { value: "default", label: "Default theme" },
  { value: "neobrutalism", label: "Neobrutalism" },
] as const;
type Brand = (typeof brands)[number]["value"];

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Damson (unavailable)", value: "damson", disabled: true },
];

const frameworks = [
  { label: "React 19", value: "react" },
  { label: "Vue 3", value: "vue" },
  { label: "Svelte 5", value: "svelte" },
  { label: "Angular (unavailable)", value: "angular", disabled: true },
];

// Long enough to overflow the popup, so the scroll arrows appear and keyboard
// navigation has to keep the highlighted row clear of them.
const zones = Array.from({ length: 80 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return { label: `Zone ${number}`, value: `zone-${number}` };
});

// Long enough to need scrolling inside a consumer maxHeight.
const longMenuItems = Array.from({ length: 30 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return { label: `Menu item ${number}`, value: `item-${number}` };
});

/** The variants a theme can move on hover and press; see `e2e/neobrutalism.spec.ts`. */
const pressVariants = ["default", "destructive", "outline", "secondary"] as const;

/** A plain custom component rendering a native button, used to check forwarding. */
function CustomButton(props: ComponentProps<"button">) {
  return <button {...props} />;
}

let preMountToastQueued = false;

/**
 * Rendered before <Toaster /> so its effect fires a toast before the provider
 * subscribes; `?premount=1` exercises the queue replay.
 */
function PreMountToastProbe() {
  useEffect(() => {
    if (preMountToastQueued) return;
    if (!new URLSearchParams(window.location.search).has("premount")) return;
    preMountToastQueued = true;
    toast.success("Queued before mount", { duration: 0 });
  }, []);
  return null;
}

export function Playground({ open }: { open?: Partial<OpenState> }) {
  const [mode, setMode] = useState<ThemeMode>("light");
  const [brand, setBrand] = useState<Brand>("default");
  const [disabledLinkClicks, setDisabledLinkClicks] = useState(0);
  const [formSubmits, setFormSubmits] = useState(0);
  const [menuAction, setMenuAction] = useState("none");
  const [toastActionClicks, setToastActionClicks] = useState(0);
  const [persistentToasts, setPersistentToasts] = useState(false);
  const [presses, setPresses] = useState({ default: 0, destructive: 0, outline: 0, secondary: 0 });
  const scopedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", mode);
  }, [mode]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("persistent")) {
      setPersistentToasts(true);
    }
  }, []);

  return (
    <>
      {/* In <body>, so it comes after tokens.css and wins at equal specificity. */}
      {brand === "neobrutalism" && <style>{neobrutalismCss}</style>}
      <main {...stylex.props(styles.page)}>
        <header {...stylex.props(styles.header)}>
          <h1 {...stylex.props(styles.title)}>niway-ui playground</h1>
          <div {...stylex.props(styles.row)} role="group" aria-label="Style">
            {brands.map((option) => (
              <Button
                key={option.value}
                size="sm"
                variant={brand === option.value ? "default" : "outline"}
                aria-pressed={brand === option.value}
                onClick={() => setBrand(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div {...stylex.props(styles.row)} role="group" aria-label="Theme">
            {themeModes.map((option) => (
              <Button
                key={option}
                size="sm"
                variant={mode === option ? "default" : "outline"}
                aria-pressed={mode === option}
                onClick={() => setMode(option)}
              >
                {option[0]?.toUpperCase() + option.slice(1)}
              </Button>
            ))}
          </div>
        </header>

        <section {...stylex.props(styles.section)} aria-labelledby="buttons-heading">
          <h2 id="buttons-heading" {...stylex.props(styles.sectionTitle)}>
            Button
          </h2>
          <div {...stylex.props(styles.row)}>
            <Button>Default</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div {...stylex.props(styles.row)}>
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Add item">
              <PlusIcon size={16} aria-hidden="true" />
            </Button>
          </div>
          <div {...stylex.props(styles.row)}>
            <Button render={<a href="#link-button-target">Link button</a>} />
            <Button
              disabled
              render={
                <a
                  href="#disabled-link-target"
                  onClick={() => setDisabledLinkClicks((count) => count + 1)}
                >
                  Disabled link
                </a>
              }
              onClick={() => setDisabledLinkClicks((count) => count + 1)}
            />
            <span {...stylex.props(styles.linkFeedback)} data-testid="disabled-link-clicks">
              {disabledLinkClicks}
            </span>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setFormSubmits((count) => count + 1);
              }}
            >
              <Button render={<CustomButton>Custom button</CustomButton>} />
              <span {...stylex.props(styles.linkFeedback)} data-testid="form-submits">
                {formSubmits}
              </span>
            </form>
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="press-heading">
          <h2 id="press-heading" {...stylex.props(styles.sectionTitle)}>
            Button hit area
          </h2>
          <div {...stylex.props(styles.row)}>
            {pressVariants.map((variant, index) => (
              <Fragment key={variant}>
                <Button
                  variant={variant}
                  data-testid={`press-${variant}`}
                  onClick={() =>
                    setPresses((counts) => ({ ...counts, [variant]: counts[variant] + 1 }))
                  }
                >
                  Target {index + 1}
                </Button>
                <span {...stylex.props(styles.linkFeedback)} data-testid={`press-count-${variant}`}>
                  {presses[variant]}
                </span>
              </Fragment>
            ))}
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="overlays-heading">
          <h2 id="overlays-heading" {...stylex.props(styles.sectionTitle)}>
            Dialog and Select
          </h2>
          <div {...stylex.props(styles.row)}>
            <Dialog defaultOpen={open?.dialog}>
              <DialogTrigger render={<Button variant="outline">Open dialog</Button>} />
              <Button disabled render={<DialogTrigger>Disabled dialog trigger</DialogTrigger>} />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit profile</DialogTitle>
                  <DialogDescription>
                    Pick your favorite fruit. Changes apply when you save.
                  </DialogDescription>
                </DialogHeader>
                <div {...stylex.props(styles.column)}>
                  <span id="fruit-label" {...stylex.props(styles.label)}>
                    Favorite fruit
                  </span>
                  <Select items={fruits} defaultValue="banana" defaultOpen={open?.fruit}>
                    <SelectTrigger aria-labelledby="fruit-label">
                      <SelectValue placeholder="Choose a fruit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Fruits</SelectLabel>
                        {fruits.map((fruit) => (
                          <SelectItem
                            key={fruit.value}
                            value={fruit.value}
                            disabled={fruit.disabled}
                          >
                            {fruit.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div {...stylex.props(styles.row)}>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="outline">Dialog menu</Button>} />
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => setMenuAction("Dialog: rename")}>
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setMenuAction("Dialog: delete")}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <span {...stylex.props(styles.menuFeedback)}>Menu inside the dialog layer</span>
                  <Button
                    onClick={() => toast.info("Dialog toast", { duration: 0 })}
                    variant="outline"
                  >
                    Show toast
                  </Button>
                </div>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline">Cancel</Button>} />
                  <DialogClose render={<Button>Save</Button>} />
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div {...stylex.props(styles.column)}>
            <span id="framework-label" {...stylex.props(styles.label)}>
              Framework
            </span>
            <Select items={frameworks} defaultValue="react" defaultOpen={open?.framework}>
              <SelectTrigger aria-labelledby="framework-label">
                <SelectValue placeholder="Choose a framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Frameworks</SelectLabel>
                  {frameworks.map((framework) => (
                    <SelectItem
                      key={framework.value}
                      value={framework.value}
                      disabled={framework.disabled}
                    >
                      {framework.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div {...stylex.props(styles.row)}>
            <Field invalid style={styles.field}>
              <span id="field-invalid-label" {...stylex.props(styles.label)}>
                Invalid select (Field.Root)
              </span>
              <Select items={frameworks} defaultValue="vue">
                <SelectTrigger aria-labelledby="field-invalid-label">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {frameworks.map((framework) => (
                    <SelectItem
                      key={framework.value}
                      value={framework.value}
                      disabled={framework.disabled}
                    >
                      {framework.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div {...stylex.props(styles.column)}>
              <span id="aria-invalid-label" {...stylex.props(styles.label)}>
                Invalid select (aria-invalid)
              </span>
              <Select items={frameworks} defaultValue="svelte">
                <SelectTrigger aria-labelledby="aria-invalid-label" aria-invalid="true">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {frameworks.map((framework) => (
                    <SelectItem
                      key={framework.value}
                      value={framework.value}
                      disabled={framework.disabled}
                    >
                      {framework.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div {...stylex.props(styles.column)}>
              <span id="zone-label" {...stylex.props(styles.label)}>
                Zone
              </span>
              <Select items={zones} defaultValue="zone-40">
                <SelectTrigger aria-labelledby="zone-label">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((zone) => (
                    <SelectItem key={zone.value} value={zone.value}>
                      {zone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div {...stylex.props(styles.column)}>
              <span id="limited-zone-label" {...stylex.props(styles.label)}>
                Zone (maxHeight 200)
              </span>
              <Select items={zones} defaultValue="zone-40">
                <SelectTrigger aria-labelledby="limited-zone-label">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={styles.limited}>
                  {zones.map((zone) => (
                    <SelectItem key={zone.value} value={zone.value}>
                      {zone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div {...stylex.props(styles.column)}>
              <span id="limited-zone-unlined-label" {...stylex.props(styles.label)}>
                Zone below trigger (maxHeight 200)
              </span>
              <Select items={zones} defaultValue="zone-40">
                <SelectTrigger aria-labelledby="limited-zone-unlined-label">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} style={styles.limited}>
                  {zones.map((zone) => (
                    <SelectItem key={zone.value} value={zone.value}>
                      {zone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="scoped-heading">
          <h2 id="scoped-heading" {...stylex.props(styles.sectionTitle)}>
            Scoped theme
          </h2>
          <p {...stylex.props(styles.hint)}>
            The box overrides <code>--primary</code> inline; the Select portal mounts inside it, so
            the check mark in its popup takes the overridden colour.
          </p>
          <div
            id="scoped-theme"
            ref={scopedRef}
            {...stylex.props(styles.scoped)}
            style={
              {
                "--accent-foreground": "rgb(5, 150, 105)",
                "--primary": "rgb(220, 38, 38)",
              } as CSSProperties
            }
          >
            <span id="scoped-label" {...stylex.props(styles.label)}>
              Scoped select
            </span>
            <Select items={frameworks} defaultValue="react">
              <SelectTrigger aria-labelledby="scoped-label">
                <SelectValue />
              </SelectTrigger>
              <SelectContent container={scopedRef}>
                {frameworks.map((framework) => (
                  <SelectItem
                    key={framework.value}
                    value={framework.value}
                    disabled={framework.disabled}
                  >
                    {framework.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button size="sm" variant="outline">
                    Scoped menu
                  </Button>
                }
              />
              <DropdownMenuContent container={scopedRef}>
                <DropdownMenuCheckboxItem defaultChecked>Scoped item</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="forms-heading">
          <h2 id="forms-heading" {...stylex.props(styles.sectionTitle)}>
            Form fields and checkbox
          </h2>
          <div {...stylex.props(styles.grid)}>
            <div {...stylex.props(styles.formStack)}>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" placeholder="you@example.com" type="email" />
                <FieldDescription>We only use this for account notices.</FieldDescription>
              </Field>
              <div {...stylex.props(styles.formStack)}>
                <Label htmlFor="plain-input">Label + Input</Label>
                <Input id="plain-input" placeholder="With a standalone Label" />
              </div>
              <div {...stylex.props(styles.formStack)}>
                <Label htmlFor="file-input">Upload file</Label>
                <Input id="file-input" type="file" />
              </div>
              <Field orientation="responsive">
                <Checkbox />
                <FieldLabel>Responsive terms</FieldLabel>
              </Field>
              <Field invalid>
                <FieldLabel>Email (invalid)</FieldLabel>
                <Input defaultValue="not-an-email" />
                <FieldError
                  errors={[
                    { message: "Enter a valid email address." },
                    { message: "Enter a valid email address." },
                  ]}
                />
              </Field>
              <Field disabled>
                <FieldLabel>Disabled input</FieldLabel>
                <Input disabled defaultValue="Locked" />
              </Field>
              <div {...stylex.props(styles.formStack)}>
                <Label htmlFor="readonly-input">Read-only input</Label>
                <Input id="readonly-input" readOnly defaultValue="Read only value" />
              </div>
              <div {...stylex.props(styles.formStack)}>
                <Label htmlFor="aria-invalid-input">Invalid by aria-invalid</Label>
                <Input
                  aria-invalid="true"
                  defaultValue="Invalid by aria-invalid"
                  id="aria-invalid-input"
                />
              </div>
              <div {...stylex.props(styles.formStack)}>
                <Label data-disabled htmlFor="disabled-label-input">
                  Disabled label
                </Label>
                <Input disabled id="disabled-label-input" value="Disabled" readOnly />
              </div>
            </div>

            <div {...stylex.props(styles.formStack)}>
              <Field>
                <FieldLabel htmlFor="notes">Notes</FieldLabel>
                <Textarea id="notes" placeholder="Add a note..." />
                <FieldDescription>Textarea shares the input box.</FieldDescription>
              </Field>
              <Field invalid>
                <FieldLabel>Notes (invalid)</FieldLabel>
                <Textarea defaultValue="Too short" />
                <FieldError errors={[{ message: "Notes must be at least 20 characters." }]} />
              </Field>
              <Field disabled>
                <FieldLabel>Notes (disabled)</FieldLabel>
                <Textarea disabled defaultValue="Disabled textarea" />
              </Field>
              <FieldGroup>
                <FieldSeparator>or</FieldSeparator>
              </FieldGroup>
            </div>

            <div {...stylex.props(styles.formStack)}>
              <div {...stylex.props(styles.checkboxRow)}>
                <Checkbox aria-labelledby="checkbox-updates-label" />
                <span id="checkbox-updates-label" {...stylex.props(styles.checkboxLabel)}>
                  Email updates
                </span>
              </div>
              {/* oxlint-disable-next-line eslint-plugin-jsx-a11y/label-has-associated-control -- Base UI Checkbox is a custom control */}
              <label {...stylex.props(styles.checkboxRow)}>
                <Checkbox />
                <span {...stylex.props(styles.checkboxLabel)}>Wrapped label</span>
              </label>
              <div {...stylex.props(styles.checkboxRow)}>
                <Checkbox aria-label="Checked checkbox" defaultChecked />
                <span {...stylex.props(styles.checkboxLabel)}>Checked</span>
              </div>
              <div {...stylex.props(styles.checkboxRow)}>
                <Checkbox aria-label="Indeterminate checkbox" indeterminate />
                <span {...stylex.props(styles.checkboxLabel)}>Indeterminate</span>
              </div>
              <div {...stylex.props(styles.checkboxRow)}>
                <Checkbox aria-label="Disabled checkbox" disabled />
                <span {...stylex.props(styles.checkboxLabel)}>Disabled</span>
              </div>
              <div {...stylex.props(styles.checkboxRow)}>
                <Checkbox aria-label="Disabled checked checkbox" defaultChecked disabled />
                <span {...stylex.props(styles.checkboxLabel)}>Disabled checked</span>
              </div>
              <Field invalid orientation="horizontal">
                <Checkbox />
                <FieldLabel>Accept terms (invalid)</FieldLabel>
              </Field>
              <Field invalid orientation="horizontal">
                <Checkbox defaultChecked />
                <FieldLabel>Checked invalid</FieldLabel>
              </Field>
              <div {...stylex.props(styles.checkboxRow)}>
                <Checkbox aria-invalid="true" aria-label="Invalid by aria-invalid" />
                <span {...stylex.props(styles.checkboxLabel)}>Invalid by aria-invalid</span>
              </div>
            </div>
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="dropdown-heading">
          <h2 id="dropdown-heading" {...stylex.props(styles.sectionTitle)}>
            Dropdown menu
          </h2>
          <div {...stylex.props(styles.row)}>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline">Open menu</Button>} />
              <DropdownMenuContent>
                <DropdownMenuLabel>Loose label</DropdownMenuLabel>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My account</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setMenuAction("Profile")}>
                    Profile
                    <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled>Disabled item</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setMenuAction("Delete")} variant="destructive">
                    Delete
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<a href="#menu-docs-link">Documentation</a>} />
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>More tools</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuLabel>Submenu label</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => setMenuAction("Sub tool")}>
                        Sub tool
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Visibility</DropdownMenuLabel>
                  <DropdownMenuCheckboxItem defaultChecked>Show archived</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>Show hidden files</DropdownMenuCheckboxItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup defaultValue="comfortable">
                  <DropdownMenuLabel>Density</DropdownMenuLabel>
                  <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <span data-testid="menu-action" {...stylex.props(styles.menuFeedback)}>
              {menuAction}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline">Open long menu</Button>} />
              <DropdownMenuContent style={styles.limited}>
                {longMenuItems.map((item) => (
                  <DropdownMenuItem key={item.value} onClick={() => setMenuAction(item.label)}>
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="display-heading">
          <h2 id="display-heading" {...stylex.props(styles.sectionTitle)}>
            Badge, card, table and feedback
          </h2>
          <div {...stylex.props(styles.row)}>
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="ghost">Ghost</Badge>
            <Badge variant="link">Link</Badge>
            <Badge render={<a href="#badge-link">Linked badge</a>} variant="outline" />
          </div>
          <div {...stylex.props(styles.grid)}>
            <Card>
              <CardHeader>
                <CardTitle>Starter plan</CardTitle>
                <CardAction>
                  <Badge variant="secondary">Active</Badge>
                </CardAction>
                <CardDescription>Everything you need to begin.</CardDescription>
              </CardHeader>
              <CardContent>
                <p {...stylex.props(styles.hint)}>Includes 3 projects and community support.</p>
              </CardContent>
              <CardFooter>
                <Button size="sm">Upgrade</Button>
                <Button size="sm" variant="outline">
                  Manage
                </Button>
              </CardFooter>
            </Card>
            <div {...stylex.props(styles.formStack)}>
              <div {...stylex.props(styles.checkboxRow)}>
                <Spinner />
                <span {...stylex.props(styles.checkboxLabel)}>Spinner</span>
              </div>
              <div {...stylex.props(styles.skeletonRow)}>
                <Skeleton style={styles.skeletonAvatar} />
                <div {...stylex.props(styles.skeletonGrow)}>
                  <Skeleton />
                </div>
              </div>
              <Skeleton style={styles.limited} />
            </div>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <InboxIcon aria-hidden="true" size={16} />
                </EmptyMedia>
                <EmptyTitle>No todos yet</EmptyTitle>
                <EmptyDescription>Create one above to get started.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
          <Table>
            <TableCaption>Team members</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Ada Lovelace</TableCell>
                <TableCell>Engineer</TableCell>
                <TableCell>
                  <Badge variant="secondary">Active</Badge>
                </TableCell>
              </TableRow>
              <TableRow data-state="selected">
                <TableCell>Grace Hopper</TableCell>
                <TableCell>Admiral</TableCell>
                <TableCell>
                  <Badge>Owner</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <Separator />
          <div {...stylex.props(styles.verticalDemo)}>
            <span {...stylex.props(styles.checkboxLabel)}>Above</span>
            <Separator orientation="vertical" />
            <span {...stylex.props(styles.checkboxLabel)}>Below</span>
          </div>
        </section>

        <section {...stylex.props(styles.section)} aria-labelledby="toast-heading">
          <h2 id="toast-heading" {...stylex.props(styles.sectionTitle)}>
            Toast
          </h2>
          <div {...stylex.props(styles.row)}>
            <Button
              onClick={() =>
                toast.success("Changes saved", { description: "Your profile was updated." })
              }
            >
              Success toast
            </Button>
            <Button
              onClick={() =>
                toast.error("Could not save", {
                  action: {
                    label: "Retry",
                    onClick: () => setToastActionClicks((count) => count + 1),
                  },
                  description: "Check your connection and try again.",
                })
              }
              variant="outline"
            >
              Error toast with action
            </Button>
            <Button
              onClick={() =>
                toast.error("Sticky error", {
                  action: {
                    label: "Keep open",
                    onClick: (event) => {
                      event.preventDefault();
                      setToastActionClicks((count) => count + 1);
                    },
                  },
                })
              }
              variant="outline"
            >
              Sticky toast with action
            </Button>
            <Button
              onClick={() => toast.info("Heads up", { description: "A new version is available." })}
              variant="outline"
            >
              Info toast
            </Button>
            <Button onClick={() => toast.warning("Storage almost full")} variant="outline">
              Warning toast
            </Button>
            <Button onClick={() => toast("Copied to clipboard")} variant="outline">
              Plain toast
            </Button>
            <Button
              onClick={() => {
                for (let index = 1; index <= 4; index++) {
                  toast.info(`Overflow ${index}`, { duration: 0 });
                }
              }}
              variant="outline"
            >
              Toast limit
            </Button>
            <Button
              onClick={() => toast.info("Stays open", { duration: Infinity })}
              variant="outline"
            >
              Infinite toast
            </Button>
            <Button
              onClick={() =>
                toast.info("Long text", {
                  description: `https://example.com/${"a".repeat(120)}`,
                  duration: 0,
                })
              }
              variant="outline"
            >
              Long text toast
            </Button>
            <Button
              onClick={() => {
                void toast.promise(
                  new Promise<string>((resolve) => {
                    window.setTimeout(() => resolve("done"), 400);
                  }),
                  {
                    error: "Data failed",
                    loading: "Loading data",
                    success: "Data loaded",
                  },
                );
              }}
              variant="outline"
            >
              Promise toast
            </Button>
            <Button onClick={() => toast.dismiss()} variant="outline">
              Dismiss all toasts
            </Button>
            <span data-testid="toast-action-clicks" {...stylex.props(styles.menuFeedback)}>
              {toastActionClicks}
            </span>
          </div>
        </section>
        <Catalog />
      </main>
      <PreMountToastProbe />
      <Toaster richColors timeout={persistentToasts ? Infinity : undefined} />
    </>
  );
}

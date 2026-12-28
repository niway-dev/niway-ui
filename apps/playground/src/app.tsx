import { PlusIcon } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as stylex from "@stylexjs/stylex";

import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { colors, layout, radius, typography } from "@/lib/tokens.stylex";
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
});

const themeModes = ["light", "dark", "system"] as const;
type ThemeMode = (typeof themeModes)[number];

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

export function Playground({ open }: { open?: Partial<OpenState> }) {
  const [mode, setMode] = useState<ThemeMode>("light");
  const scopedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", mode);
  }, [mode]);

  return (
    <main {...stylex.props(styles.page)}>
      <header {...stylex.props(styles.header)}>
        <h1 {...stylex.props(styles.title)}>niway-ui playground</h1>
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
      </section>

      <section {...stylex.props(styles.section)} aria-labelledby="overlays-heading">
        <h2 id="overlays-heading" {...stylex.props(styles.sectionTitle)}>
          Dialog and Select
        </h2>
        <div {...stylex.props(styles.row)}>
          <Dialog defaultOpen={open?.dialog}>
            <DialogTrigger render={<Button variant="outline">Open dialog</Button>} />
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
                        <SelectItem key={fruit.value} value={fruit.value} disabled={fruit.disabled}>
                          {fruit.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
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
          style={{ "--primary": "rgb(220, 38, 38)" } as CSSProperties}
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
        </div>
      </section>
    </main>
  );
}

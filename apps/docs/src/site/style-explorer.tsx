/*
 * Every component on a curved carousel, and every style in a strip below it.
 * The carousel is a native scroller with snap points: touch, trackpad and
 * momentum are the browser's, and the curve is drawn from the scroll position.
 */
/*
 * The carousel is a focusable scroller with its own arrow keys. Clicking or
 * dragging a slide is a shortcut for what the arrow buttons do.
 */
/* oxlint-disable eslint-plugin-jsx-a11y/no-noninteractive-element-interactions, eslint-plugin-jsx-a11y/no-noninteractive-tabindex, eslint-plugin-jsx-a11y/click-events-have-key-events, eslint-plugin-jsx-a11y/no-static-element-interactions */
import * as stylex from "@stylexjs/stylex";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  LayoutGridIcon,
  PaletteIcon,
} from "lucide-react";
import {
  type ComponentType,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { colors, layout, page, typography } from "@/lib/tokens.stylex";
import { componentHref, themeHref } from "./nav";
import { cli, components } from "./registry";
import { Specimen } from "./specimens";
import { styleItems, useSiteStyle } from "./theme-select";

const demos = import.meta.glob<ComponentType>("../demos/*.tsx", {
  import: "default",
  eager: true,
});

const groups: Array<[string, string[]]> = [
  ["Actions", ["button", "dropdown-menu"]],
  ["Display", ["badge", "card", "avatar", "chart", "table", "accordion", "separator", "kbd"]],
  [
    "Forms",
    [
      "field",
      "input",
      "input-group",
      "select",
      "switch",
      "checkbox",
      "radio-group",
      "slider",
      "combobox",
      "drawer-select",
      "textarea",
      "label",
    ],
  ],
  ["Navigation", ["tabs", "steps", "pagination", "breadcrumb"]],
  ["Feedback", ["alert", "progress", "toast", "empty", "skeleton", "spinner"]],
  ["Overlays", ["dialog", "alert-dialog", "sheet", "drawer", "popover", "tooltip"]],
];
const grouped = new Set(groups.flatMap(([, names]) => names));
/** A component missing from the groups still shows, at the end. */
const rest = components.filter((item) => !grouped.has(item.name)).map((item) => item.name);
const categories = [...groups, ["More", rest] as [string, string[]]]
  .map(([name, names]) => ({
    name,
    items: names.flatMap((id) => components.find((item) => item.name === id) ?? []),
  }))
  .filter((category) => category.items.length > 0);
const slides = categories.flatMap((category) =>
  category.items.map((item) => ({ name: item.name, title: item.title, category: category.name })),
);
const options = slides.map((slide) => ({ value: slide.name, label: slide.title }));
const start = Math.max(
  0,
  slides.findIndex((slide) => slide.name === "card"),
);

/** The arc's radius, and how far above it the components stand. */
const arc = 1300;
const lift = 44;
const stageHeight = 460;
/** The lit band behind the component in the middle; the panel below has its width. */
const spotlight = 720;
/** The tallest and widest a component is drawn. */
const demoHeight = 350;
const demoWidth = 400;
const demoShare = 0.88;
const demoGrowth = 1.05;
/** Kept free between the band and a neighbour, for its shadow. */
const gap = 16;

/**
 * How far the wheel turns per component, in radians. A neighbour leans in, so its
 * inner top corner is the one that must clear the band: for the largest demo that
 * is `inner * sin(turn) - half * cos(turn) = clear`, solved here for `turn`.
 */
function turnPerSlide(width: number) {
  const half = (Math.min(demoWidth, demoShare * width) * demoGrowth) / 2;
  const inner = arc - lift - demoHeight;
  const clear = width / 2 + gap;
  return Math.atan2(half, inner) + Math.asin(clear / Math.hypot(inner, half));
}

const still = "@media (prefers-reduced-motion: reduce)";

const styles = stylex.create({
  // Up against the header, once the menu between them is gone.
  root: {
    marginBlockStart: { default: 0, "@media (min-width: 900px)": `calc(-1 * ${layout.space6})` },
  },
  stage: { height: stageHeight, overflow: "hidden", position: "relative" },
  // Over the stage's empty top corners, above the scroller.
  nav: {
    display: "flex",
    insetInline: 0,
    justifyContent: "space-between",
    pointerEvents: "none",
    position: "absolute",
    top: layout.space3,
    zIndex: 1,
  },
  navLink: { pointerEvents: "auto" },
  circle: {
    borderColor: colors.border,
    borderRadius: "50%",
    borderStyle: "solid",
    borderWidth: 1,
    bottom: 0,
    height: arc * 2,
    left: "50%",
    marginLeft: -arc,
    overflow: "hidden",
    pointerEvents: "none",
    position: "absolute",
    width: arc * 2,
  },
  spotlight: {
    backgroundColor: `color-mix(in srgb, ${colors.muted} 55%, ${colors.background})`,
    bottom: 0,
    height: stageHeight,
    left: "50%",
    position: "absolute",
    transform: "translateX(-50%)",
    width: `min(${spotlight}px, 100vw)`,
  },
  scroller: {
    cursor: "grab",
    display: "flex",
    inset: 0,
    outlineColor: colors.ring,
    outlineOffset: -2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    overflowX: "auto",
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    paddingInline: `calc(50% - min(${spotlight / 2}px, 50%))`,
    position: "absolute",
    scrollbarWidth: "none",
    scrollSnapType: "x mandatory",
  },
  dragging: { cursor: "grabbing", scrollSnapType: "none", userSelect: "none" },
  slide: {
    flexBasis: `min(${spotlight}px, 100%)`,
    flexGrow: 0,
    flexShrink: 0,
    position: "relative",
    scrollSnapAlign: "center",
  },
  // Moved by the scroll position; the slide itself stays put, so snapping does too.
  mover: {
    alignItems: "flex-end",
    bottom: lift,
    display: "flex",
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
    transformOrigin: "50% 100%",
  },
  aside: { cursor: "pointer" },
  demo: {
    cursor: "auto",
    flexShrink: 0,
    transformOrigin: "50% 100%",
    width: `min(${demoWidth}px, ${demoShare * 100}%)`,
  },
  panel: {
    alignItems: "center",
    borderColor: colors.border,
    borderInlineStyle: "solid",
    borderInlineWidth: 1,
    display: "flex",
    flexDirection: "column",
    gap: layout.space5,
    marginInline: "auto",
    maxWidth: spotlight,
    paddingBlock: layout.space6,
  },
  row: { alignItems: "center", display: "flex", gap: layout.space2, justifyContent: "center" },
  heading: { justifyContent: "space-between", paddingInline: layout.space3, width: "100%" },
  title: {
    fontFamily: typography.fontTitle,
    fontSize: "clamp(30px, 8vw, 46px)",
    fontWeight: typography.weightTitle,
    letterSpacing: typography.titleLetterSpacing,
    lineHeight: 1.15,
    margin: 0,
    textAlign: "center",
    textTransform: typography.titleTransform,
  },
  jump: { width: 210 },
  srOnly: {
    clipPath: "inset(50%)",
    height: 1,
    overflow: "hidden",
    position: "absolute",
    whiteSpace: "nowrap",
    width: 1,
  },
  command: {
    color: colors.mutedForeground,
    fontFamily: typography.fontMono,
    fontSize: 12,
    margin: 0,
    overflowWrap: "anywhere",
    paddingInline: layout.space4,
    textAlign: "center",
  },
  strip: {
    display: "flex",
    gap: layout.space3,
    listStyle: "none",
    margin: 0,
    overflowX: "auto",
    // Room for the ring of the chosen tile.
    paddingBlock: layout.space2,
    paddingInline: layout.space2,
    // So a tile's `offsetLeft` is measured from the strip, not from the page.
    position: "relative",
    scrollbarWidth: "thin",
  },
  // Centred when it fits, scrolled from its first tile when it does not.
  tile: {
    flexShrink: 0,
    marginInlineEnd: { default: 0, ":last-child": "auto" },
    marginInlineStart: { default: 0, ":first-child": "auto" },
    position: "relative",
    width: 116,
  },
  picture: {
    alignItems: "center",
    backgroundColor: colors.background,
    backgroundImage: page.backgroundImage,
    backgroundSize: page.backgroundSize,
    borderColor: colors.border,
    borderRadius: 18,
    borderStyle: "solid",
    borderWidth: 1,
    color: colors.foreground,
    display: "flex",
    fontFamily: typography.fontSans,
    height: 96,
    justifyContent: "center",
    overflow: "hidden",
  },
  shrink: { flexShrink: 0, transform: "scale(0.72)" },
  choose: {
    alignItems: "flex-end",
    backgroundColor: "transparent",
    borderRadius: 20,
    borderStyle: "none",
    color: { default: colors.mutedForeground, ":hover": colors.foreground },
    cursor: "pointer",
    display: "flex",
    fontSize: 13,
    height: 124,
    justifyContent: "center",
    left: 0,
    outlineColor: colors.ring,
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    padding: 0,
    position: "absolute",
    top: 0,
    width: "100%",
  },
  tileHeight: { height: 124 },
  ringBox: { borderRadius: 18 },
  chosen: {
    boxShadow: `0 0 0 2px ${colors.background}, 0 0 0 4px ${colors.ring}`,
    transitionDuration: { default: "160ms", [still]: "0s" },
    transitionProperty: "box-shadow",
  },
  credit: {
    color: colors.mutedForeground,
    fontSize: 13,
    marginBlock: `${layout.space5} 0`,
    textAlign: "center",
  },
  creditLink: {
    color: { default: "inherit", ":hover": colors.foreground },
    outlineColor: colors.ring,
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    textDecorationLine: "underline",
    textUnderlineOffset: 3,
  },
  chosenName: { color: colors.foreground, fontWeight: 600 },
});

/** How wide the demo's content really is: most rows end before their box does. */
function contentWidth(box: HTMLElement) {
  const root = box.firstElementChild;
  if (!(root instanceof HTMLElement)) return box.offsetWidth;
  const rows = [root, ...root.children].filter((item) => item instanceof HTMLElement);
  if (root.offsetWidth < box.offsetWidth) return root.offsetWidth;
  const ends = rows.slice(1).map((row) => row.offsetLeft - root.offsetLeft + row.offsetWidth);
  return Math.max(...ends, 0) || box.offsetWidth;
}

/** Centres a demo and fits it to the stage: a tall one shrinks, a small one grows a little. */
function Fit({ children, inert }: { children: ReactNode; inert: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const fit = () => {
      const content = contentWidth(box);
      // Base UI lines a select's list up with its trigger as if both were scaled, but the list
      // is in <body>: any scale here moves it off the trigger.
      const natural = box.querySelector('[data-slot="select-trigger"]') !== null;
      const scale = natural
        ? 1
        : Math.min(1.3, (box.offsetWidth * demoGrowth) / content, demoHeight / box.offsetHeight);
      box.style.transform = `scale(${scale}) translateX(${(box.offsetWidth - content) / 2}px)`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} inert={inert} {...stylex.props(styles.demo)}>
      {children}
    </div>
  );
}

function useCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(start);
  // Where the last request goes, so quick presses add up during the animation.
  const target = useRef(start);
  // True while the scroll is the one `go` started, not one of the user's.
  const gliding = useRef(false);

  const width = () => ref.current?.firstElementChild?.getBoundingClientRect().width || 1;

  const go = (index: number, smooth = true) => {
    const scroller = ref.current;
    if (!scroller) return;
    target.current = Math.min(slides.length - 1, Math.max(0, index));
    const left = target.current * width();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A scroll that does not move ends no glide, so do not start one.
    gliding.current = smooth && !reduced && Math.abs(scroller.scrollLeft - left) >= 1;
    scroller.scrollTo({ left, behavior: gliding.current ? "smooth" : "instant" });
  };

  useLayoutEffect(() => {
    const scroller = ref.current;
    if (!scroller) return;
    let frame = 0;
    let size = 0;

    const draw = () => {
      frame = 0;
      const step = width();
      const position = scroller.scrollLeft / step;
      const reach = arc - lift;
      const turn = turnPerSlide(step);
      for (const [index, slide] of [...scroller.children].entries()) {
        const mover = slide.firstElementChild as HTMLElement;
        const away = index - position;
        const angle = away * turn;
        const visible = Math.abs(away) < 3;
        mover.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;
        const x = reach * Math.sin(angle) - away * step;
        const y = reach * (Math.cos(angle) - 1);
        mover.style.transform = `translate(${x}px, ${y}px) rotate(${-angle}rad)`;
      }
      setActive(Math.min(slides.length - 1, Math.max(0, Math.round(position))));
    };
    // Follow the user's own scroll as it goes, so the arrows count from where
    // it is now and not from where it last came to rest.
    const follow = () => {
      if (!gliding.current) target.current = Math.round(scroller.scrollLeft / width());
      frame ||= requestAnimationFrame(draw);
    };
    const settle = () => {
      gliding.current = false;
      target.current = Math.round(scroller.scrollLeft / width());
    };
    // A finger, a pen or the mouse on the scroller takes over from a glide.
    const take = () => {
      gliding.current = false;
    };

    // A mouse wheel has no horizontal axis: one notch is one component. At
    // either end it goes back to scrolling the page.
    let turned = 0;
    let last = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      // Sideways is the browser's to scroll.
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return take();
      const next = target.current + Math.sign(event.deltaY);
      if (next < 0 || next >= slides.length) return;
      event.preventDefault();
      if (event.timeStamp - last > 200) turned = 0;
      last = event.timeStamp;
      turned += event.deltaMode === 0 ? event.deltaY : event.deltaY * 40;
      if (Math.abs(turned) < 80) return;
      turned = 0;
      go(next);
    };

    const observer = new ResizeObserver(() => {
      if (size === scroller.clientWidth) return;
      size = scroller.clientWidth;
      go(target.current, false);
      draw();
    });
    observer.observe(scroller);
    scroller.addEventListener("scroll", follow, { passive: true });
    scroller.addEventListener("pointerdown", take);
    scroller.addEventListener("scrollend", settle);
    scroller.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scroller.removeEventListener("scroll", follow);
      scroller.removeEventListener("pointerdown", take);
      scroller.removeEventListener("scrollend", settle);
      scroller.removeEventListener("wheel", wheel);
    };
  }, []);

  return { ref, active, go, target, width };
}

const interactive = "a, button, input, textarea, select, label, [role], [tabindex='-1']";

export default function StyleExplorer() {
  const { ref, active, go, target, width } = useCarousel();
  const [choice, pick] = useSiteStyle();
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const snapBack = useRef<ReturnType<typeof setTimeout>>(undefined);
  const strip = useRef<HTMLUListElement>(null);

  const slide = slides[active] ?? slides[0]!;
  const category = categories.findIndex((item) => item.name === slide.category);
  const style = choice ?? "default";
  // No `@niway/theme`: on a project that has its tokens, the CLI may offer to
  // overwrite its colours. Component pages leave it out too.
  const command = `${cli} add ${style === "default" ? "" : `@niway/theme-${style} `}@niway/${slide.name}`;

  useEffect(() => setCopied(false), [command]);
  useEffect(() => () => clearTimeout(snapBack.current), []);

  // Bring a style chosen elsewhere (the header) into view, without moving the page.
  useEffect(() => {
    const list = strip.current;
    const tile = list?.querySelector<HTMLElement>("[aria-pressed='true']")?.parentElement;
    if (!list || !tile) return;
    list.scrollTo({ left: tile.offsetLeft - (list.clientWidth - tile.offsetWidth) / 2 });
  }, [choice]);

  const jump = (name: string) => go(slides.findIndex((item) => item.name === name));
  const turnCategory = (by: number) => {
    const next = categories[(category + by + categories.length) % categories.length];
    if (next?.items[0]) jump(next.items[0].name);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
    } catch {
      // Without clipboard permission the command is still there to select.
    }
  };

  // Touch scrolls by itself; a mouse needs its own drag.
  const press = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const hit = (event.target as Element).closest(interactive);
    if (hit && hit !== ref.current && ref.current?.contains(hit)) return;
    // The last drag must not bring snapping back in the middle of this one.
    clearTimeout(snapBack.current);
    drag.current = { x: event.clientX, left: ref.current?.scrollLeft ?? 0, moved: false };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const from = drag.current;
    if (!from || !ref.current || event.buttons === 0) return;
    const by = event.clientX - from.x;
    if (!from.moved && Math.abs(by) < 6) return;
    if (!from.moved) {
      from.moved = true;
      ref.current.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    ref.current.scrollLeft = from.left - by;
  };
  const release = () => {
    if (!drag.current || !ref.current) return;
    if (drag.current.moved) {
      const by = ref.current.scrollLeft - drag.current.left;
      const from = drag.current.left / width();
      // A short pull is enough to turn one; a long one lands on the nearest.
      const near = Math.round(ref.current.scrollLeft / width());
      go(near === Math.round(from) && Math.abs(by) > 50 ? near + Math.sign(by) : near);
    }
    // Snapping comes back once the glide is over, or it would cut it short. A
    // press that did not move sets this too: it may have cancelled the last one.
    clearTimeout(snapBack.current);
    snapBack.current = setTimeout(() => setDragging(false), 450);
  };
  // A release outside is heard only once a drag has captured the pointer. Short
  // of that, leaving ends the press; after a drag, it forgets where it started.
  const leave = () => {
    if (!drag.current?.moved) release();
    drag.current = null;
  };

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.stage)}>
        <div {...stylex.props(styles.circle)}>
          <div data-slot="spotlight" {...stylex.props(styles.spotlight)} />
        </div>
        <div
          ref={ref}
          role="group"
          aria-label="Components"
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
            if (!by) return;
            event.preventDefault();
            go(target.current + by);
          }}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={leave}
          {...stylex.props(styles.scroller, dragging && styles.dragging)}
        >
          {slides.map((item, index) => {
            const Demo = demos[`../demos/${item.name}.tsx`];
            return (
              <div
                key={item.name}
                data-slide={item.name}
                onClick={() => {
                  if (index !== active && !drag.current?.moved) go(index);
                }}
                {...stylex.props(styles.slide, index !== active && styles.aside)}
              >
                <div {...stylex.props(styles.mover)}>
                  <Fit inert={index !== active}>{Demo && <Demo />}</Fit>
                </div>
              </div>
            );
          })}
        </div>
        <nav aria-label="Leave the explorer" {...stylex.props(styles.nav)}>
          <Button
            variant="secondary"
            style={styles.navLink}
            render={<a href="/" aria-label="Home" />}
          >
            <ArrowLeftIcon size={16} aria-hidden="true" />
            Home
          </Button>
          <Button
            variant="secondary"
            style={styles.navLink}
            render={<a href="/components/" aria-label="Components" />}
          >
            <LayoutGridIcon size={16} aria-hidden="true" />
            Components
          </Button>
        </nav>
      </div>

      <div {...stylex.props(styles.panel)}>
        <div {...stylex.props(styles.row, styles.heading)}>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Previous component"
            disabled={active === 0}
            onClick={() => go(target.current - 1)}
          >
            <ChevronLeftIcon size={18} aria-hidden="true" />
          </Button>
          <h1 aria-live="polite" {...stylex.props(styles.title)}>
            {slide.title}
          </h1>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Next component"
            disabled={active === slides.length - 1}
            onClick={() => go(target.current + 1)}
          >
            <ChevronRightIcon size={18} aria-hidden="true" />
          </Button>
        </div>

        <div {...stylex.props(styles.row)}>
          <Button size="icon" aria-label="Copy the install command" onClick={copy}>
            {copied ? (
              <CheckIcon size={16} aria-hidden="true" />
            ) : (
              <CopyIcon size={16} aria-hidden="true" />
            )}
          </Button>
          <span role="status" data-slot="copy-status" {...stylex.props(styles.srOnly)}>
            {copied ? "Install command copied" : ""}
          </span>
          <Button
            size="icon"
            variant="secondary"
            render={<a href={componentHref(slide.name)} aria-label={`${slide.title} docs`} />}
          >
            <BookOpenIcon size={16} aria-hidden="true" />
          </Button>
          {style !== "default" && (
            <Button
              size="icon"
              variant="secondary"
              render={<a href={themeHref(style)} aria-label="About this style" />}
            >
              <PaletteIcon size={16} aria-hidden="true" />
            </Button>
          )}
        </div>

        <div {...stylex.props(styles.row)}>
          <Button
            size="icon"
            variant="outline"
            aria-label="Previous category"
            onClick={() => turnCategory(-1)}
          >
            <ChevronLeftIcon size={16} aria-hidden="true" />
          </Button>
          <div {...stylex.props(styles.jump)}>
            <Select
              items={options}
              value={slide.name}
              onValueChange={(next) => next && jump(next as string)}
            >
              <SelectTrigger aria-label="Go to a component">
                <SelectValue>{() => slide.category}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((item) => (
                  <SelectGroup key={item.name}>
                    <SelectLabel>{item.name}</SelectLabel>
                    {item.items.map((component) => (
                      <SelectItem key={component.name} value={component.name}>
                        {component.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            size="icon"
            variant="outline"
            aria-label="Next category"
            onClick={() => turnCategory(1)}
          >
            <ChevronRightIcon size={16} aria-hidden="true" />
          </Button>
        </div>

        <p {...stylex.props(styles.command)}>{command}</p>
      </div>

      <ul ref={strip} aria-label="Styles" {...stylex.props(styles.strip)}>
        {styleItems.map((item) => {
          const chosen = item.value === style;
          return (
            <li key={item.value} {...stylex.props(styles.tile, styles.tileHeight)}>
              {/* The ring is outside the scope, so it uses the colours of the page. */}
              <div {...stylex.props(styles.ringBox, chosen && styles.chosen)}>
                <div
                  data-style-scope={item.value}
                  inert
                  aria-hidden="true"
                  {...stylex.props(styles.picture)}
                >
                  <div {...stylex.props(styles.shrink)}>
                    <Specimen name={slide.name} />
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-pressed={chosen}
                onClick={() => pick(item.value)}
                {...stylex.props(styles.choose, chosen && styles.chosenName)}
              >
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>

      <p {...stylex.props(styles.credit)}>
        Interface inspired by{" "}
        <a href="https://icons.ui-layouts.com/" {...stylex.props(styles.creditLink)}>
          UI Icons
        </a>
        , by{" "}
        <a href="https://github.com/naymurdev" {...stylex.props(styles.creditLink)}>
          Naymur Rahman
        </a>{" "}
        (ui-layouts).
      </p>
    </div>
  );
}

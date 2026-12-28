export type OpenState = {
  dialog: boolean;
  fruit: boolean;
  framework: boolean;
};

/** Which overlays start open, read from the path of a pre-rendered SSR page. */
export function openStateFromPath(pathname: string): OpenState {
  const dialog = pathname.includes("dialog");
  return {
    dialog,
    framework: pathname.includes("select-open") && !dialog,
    fruit: pathname.includes("dialog-select-open"),
  };
}

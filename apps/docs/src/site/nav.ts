/* The guides, in sidebar order. Their text lives in the repository (see guides-loader.ts). */
export const guides = [
  { id: "installation", title: "Installation" },
  { id: "theming", title: "Theming" },
  { id: "updating", title: "Updating" },
  { id: "state-styling", title: "State styling" },
] as const;

export const guideHref = (id: string) => `/docs/${id}/`;
export const componentHref = (name: string) => `/components/${name}/`;

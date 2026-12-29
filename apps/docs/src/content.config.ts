import { defineCollection } from "astro:content";
import { repositoryGuides } from "./site/guides-loader";

export const collections = {
  guides: defineCollection({ loader: repositoryGuides() }),
};

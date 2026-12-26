import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "@/keystatic.config";

const reader = createReader(process.cwd(), keystaticConfig);

export const getProfile = () => reader.singletons.profile.readOrThrow();
export const getAbout = () => reader.singletons.about.readOrThrow();
export const getBrands = async () => (await reader.singletons.brands.readOrThrow()).items;
export const getTools = async () => (await reader.singletons.tools.readOrThrow()).items;
export const getCats = () => reader.singletons.cats.readOrThrow();
export const getProcess = () => reader.singletons.process.readOrThrow();
export const getContact = () => reader.singletons.contact.readOrThrow();
export const getSettings = () => reader.singletons.settings.readOrThrow();

/** Current roles first, then by most recent. Dates are YYYY-MM-DD, so they sort as text. */
export async function getExperience() {
  const entries = await reader.collections.experience.all();
  return entries
    .map(({ slug, entry }) => ({ slug, ...entry }))
    .sort((a, b) => {
      const byEnd = (b.endDate ?? "9999").localeCompare(a.endDate ?? "9999");
      return byEnd || b.startDate.localeCompare(a.startDate);
    });
}

type Listed = { published: boolean; order: number; title: string };

const published = <T extends Listed>(items: T[]) =>
  items
    .filter((item) => item.published)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

export async function getProjects() {
  const entries = await reader.collections.projects.all();
  return published(entries.map(({ slug, entry }) => ({ slug, ...entry })));
}

export async function getServices() {
  const entries = await reader.collections.services.all();
  return published(entries.map(({ slug, entry }) => ({ slug, ...entry })));
}

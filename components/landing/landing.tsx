import type { getCats, getExperience, getProfile, getProjects, getTools } from "@/lib/content";
import { isSameTool, toolLogos } from "@/lib/logos";
import { MainButton } from "../main-button";
import { CatDirectory } from "./cat-directory";
import { Hero } from "./hero";
import type { Tool } from "./layout";

type LandingProps = {
  profile: Awaited<ReturnType<typeof getProfile>>;
  tools: Awaited<ReturnType<typeof getTools>>;
  cats: Awaited<ReturnType<typeof getCats>>;
  projects: Awaited<ReturnType<typeof getProjects>>;
  experience: Awaited<ReturnType<typeof getExperience>>;
};

/** Collects what the landing page needs, so only the logos in use are sent to the browser. */
export function Landing({ profile, tools, cats, projects, experience }: LandingProps) {
  const places = [
    ...projects.map(({ title, technologies }) => ({ title, tags: technologies })),
    ...experience.map(({ title, company, skills }) => ({ title: `${title}, ${company}`, tags: skills })),
  ];

  const keys = tools.map(({ name, logo, image }): Tool => {
    const usedIn = places.filter(({ tags }) => tags.some((tag) => isSameTool(tag, name)));
    return {
      name,
      image: image ?? undefined,
      logo: logo === "none" ? undefined : { path: toolLogos[logo].path, color: toolLogos[logo].color },
      usedIn: usedIn[0]?.title ?? "In my toolkit",
    };
  });

  const firstName = profile.name.trim().split(/\s+/)[0];
  // "Chris' portfolio", but "Yassir's portfolio".
  const loadingText =
    cats.loadingText.trim() || `Loading ${firstName}${firstName.toLowerCase().endsWith("s") ? "'" : "'s"} portfolio`;

  return (
    <>
      <Hero
        greeting={profile.greeting}
        firstName={firstName}
        tools={keys}
        cats={cats.items}
        loadingText={loadingText}
        corner={
          cats.directoryLink && (
            <CatDirectory
              href={cats.directoryLink}
              isOpen={cats.directoryOpen}
              label={cats.directoryLabel || "Cat directory"}
              title={cats.directoryTitle || cats.directoryLabel || "Cat directory"}
              text={cats.directoryText}
            />
          )
        }
      >
        <div className="hero-details">
          {profile.offer && (
            <p className="text-heading mx-auto max-w-xl text-lg leading-relaxed text-balance whitespace-pre-line sm:text-xl">
              {profile.offer}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {profile.workButtonLabel && projects.length > 0 && (
              <MainButton href="#case-studies">{profile.workButtonLabel}</MainButton>
            )}
            {profile.buttonLabel && (
              <MainButton href={profile.buttonLink} isSecondary>
                {profile.buttonLabel}
              </MainButton>
            )}
          </div>
        </div>
      </Hero>
      {tools.length > 0 && <p className="sr-only">Tools I work with: {tools.map(({ name }) => name).join(", ")}.</p>}
      {cats.items.length > 0 && <p className="sr-only">Cats flying around the page on rainbows: {cats.items.map(({ name }) => name).join(", ")}.</p>}
    </>
  );
}

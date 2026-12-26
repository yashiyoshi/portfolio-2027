import { Arrive } from "@/components/arrive";
import { Brands } from "@/components/brands";
import { CaseStudies } from "@/components/case-studies";
import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { Footer } from "@/components/footer";
import { Landing } from "@/components/landing/landing";
import { MainButton } from "@/components/main-button";
import { MonthYear } from "@/components/month-year";
import { ProcessStrip } from "@/components/process-strip";
import { Projects } from "@/components/projects";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SectionNav } from "@/components/section-nav";
import { Services } from "@/components/services";
import { SocialLinks } from "@/components/social-links";
import { Words } from "@/components/words";
import {
  getAbout,
  getBrands,
  getCats,
  getContact,
  getExperience,
  getProcess,
  getProfile,
  getProjects,
  getServices,
  getSettings,
  getTools,
} from "@/lib/content";
import { isContactFormEnabled } from "@/lib/contact-config";

/** Place in the fade-in sequence when the page below the landing screen comes into view. */
const order = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default async function Page() {
  const [profile, about, brands, services, process, experience, projects, contact, settings, tools, cats] = await Promise.all([
    getProfile(),
    getAbout(),
    getBrands(),
    getServices(),
    getProcess(),
    getExperience(),
    getProjects(),
    getContact(),
    getSettings(),
    getTools(),
    getCats(),
  ]);

  const caseStudies = projects.filter((project) => project.kind === "caseStudy");
  const sideProjects = projects.filter((project) => project.kind !== "caseStudy");

  const navSections = [
    { id: "about", label: "About" },
    ...(services.length > 0 ? [{ id: "services", label: "Services" }] : []),
    ...(experience.length > 0 ? [{ id: "experience", label: "Experience" }] : []),
    ...(caseStudies.length > 0 ? [{ id: "case-studies", label: "Case studies" }] : []),
    ...(sideProjects.length > 0 ? [{ id: "projects", label: "Projects" }] : []),
  ];

  const catsIn = (section: string) => cats.items.filter((cat) => cat.section === section);

  return (
    <>
      <a
        href="#about"
        className="bg-background text-accent sr-only z-10 p-4 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <Landing profile={profile} tools={tools} cats={cats} projects={projects} experience={experience} />

      <Arrive className="mx-auto max-w-7xl px-6 sm:px-10 md:grid md:grid-cols-[2fr_3fr] md:gap-12 lg:gap-20 lg:px-16">
        <div className="short:md:py-8 flex flex-col pt-16 md:sticky md:top-0 md:-ml-4 md:h-dvh md:overflow-y-auto md:py-20 md:pl-4">
          <header>
            <p className="name pb-1 text-5xl font-semibold tracking-tight md:text-4xl lg:text-5xl">{profile.name}</p>
            <div className="enter text-accent mt-2 text-lg leading-snug font-medium text-balance" style={order(1)}>
              {profile.titles.map((title) => (
                <p key={title}>{title}</p>
              ))}
            </div>

            <div className="enter short:md:mt-4 mt-6" style={order(2)}>
              {profile.buttonLabel && <MainButton href={profile.buttonLink}>{profile.buttonLabel}</MainButton>}
              {profile.tagline && (
                <p className="short:md:mt-4 mt-6 max-w-sm leading-relaxed text-balance whitespace-pre-line">
                  {profile.tagline}
                </p>
              )}
            </div>

            <div className="enter short:md:mt-4 mt-6 text-sm" style={order(3)}>
              <p className="text-heading flex items-center gap-2.5 font-medium">
                <span
                  aria-hidden="true"
                  className={`relative size-2 rounded-full ${profile.available ? "bg-available" : "bg-unavailable"}`}
                >
                  {profile.available && (
                    <span className="motion-safe:animate-pulse-ring bg-available absolute inset-0 rounded-full motion-reduce:hidden" />
                  )}
                </span>
                {profile.available ? profile.availableLabel : profile.unavailableLabel}
              </p>
              <ul className="text-muted mt-2 space-y-1 pl-[1.125rem]">
                {profile.positions.map((position) => (
                  <li key={position}>{position}</li>
                ))}
              </ul>
              {profile.nowText && (
                <p className="mt-3 pl-[1.125rem] text-pretty">
                  {profile.nowText}
                  {profile.nowDate && (
                    <span className="text-muted">
                      {" "}
                      (<MonthYear date={profile.nowDate} />)
                    </span>
                  )}
                </p>
              )}
            </div>
          </header>

          <div className="enter" style={order(4)}>
            <SectionNav sections={navSections} />
          </div>

          <div className="enter short:md:pt-5 mt-auto pt-10" style={order(5)}>
            <SocialLinks socials={contact.socials} />
            <Footer text={settings.footerText} className="short:md:pt-4 hidden pt-6 md:block" />
          </div>
        </div>

        <div className="short:md:pt-8 min-w-0 pt-16 pb-16 md:py-20">
          <main className="flex flex-col gap-24">
            <section id="about" aria-labelledby="about-heading" className="scroll-mt-20">
              <h2 id="about-heading" className="sr-only">
                About
              </h2>
              <div className="fade-exit">
                <p className="text-heading text-lg leading-relaxed text-pretty whitespace-pre-line lg:text-xl lg:leading-relaxed">
                  <Words text={about.main} />
                </p>
              </div>
              <div className="fade-exit">
                <p className="enter mt-6 leading-relaxed whitespace-pre-line" style={order(9)}>
                  {about.sub}
                </p>
              </div>
              <div className="fade-exit">
                <div className="enter" style={order(10)}>
                  <Brands items={brands} cats={catsIn("about")} />
                </div>
              </div>
            </section>

            {services.length > 0 && (
              <section
                id="services"
                aria-labelledby="services-heading"
                className="enter short:scroll-mt-8 scroll-mt-20"
                style={order(13)}
              >
                <SectionHeading id="services-heading" cats={catsIn("services")}>Services</SectionHeading>
                <Services items={services} linkLabel={profile.buttonLabel} link={profile.buttonLink} />
              </section>
            )}

            {process.steps.length > 0 && (
              <section aria-labelledby="process-heading" className="fade-exit">
                <Reveal>
                  <ProcessStrip heading={process.heading} steps={process.steps} />
                </Reveal>
              </section>
            )}

            {experience.length > 0 && (
              <section
                id="experience"
                aria-labelledby="experience-heading"
                className="enter short:scroll-mt-8 scroll-mt-20"
                style={order(13)}
              >
                <SectionHeading id="experience-heading" cats={catsIn("experience")}>Experience</SectionHeading>
                <Experience items={experience} />
              </section>
            )}

            {caseStudies.length > 0 && (
              <section id="case-studies" aria-labelledby="case-studies-heading" className="scroll-mt-20 short:scroll-mt-8">
                <SectionHeading id="case-studies-heading" cats={catsIn("caseStudies")}>Case studies</SectionHeading>
                <CaseStudies items={caseStudies} />
              </section>
            )}

            {sideProjects.length > 0 && (
              <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20 short:scroll-mt-8">
                <SectionHeading id="projects-heading" cats={catsIn("projects")}>Projects</SectionHeading>
                <Projects items={sideProjects} />
              </section>
            )}

            <section id="contact" className="scroll-mt-20 md:pb-16 short:scroll-mt-8">
              <Reveal>
                <Contact contact={contact} cats={cats.items} showForm={isContactFormEnabled} />
              </Reveal>
            </section>
          </main>

          <Footer text={settings.footerText} className="mt-16 md:hidden" />
        </div>
      </Arrive>
    </>
  );
}

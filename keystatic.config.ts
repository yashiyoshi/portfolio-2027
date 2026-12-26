import { collection, config, fields, singleton } from "@keystatic/core";
import { catLooks } from "./components/landing/cat-sprites";
import { serviceIcons, socialPlatforms, toOptions } from "./lib/icons";
import { toolLogos } from "./lib/logos";

const repo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO;

const textList = (label: string, itemName: string, description?: string) =>
  fields.array(
    fields.text({ label: itemName, validation: { isRequired: true } }),
    {
      label,
      description,
      itemLabel: (props) => props.value || `New ${itemName.toLowerCase()}`,
    },
  );

export default config({
  // Local: saves straight to the files in content/. Production: commits to GitHub.
  // lib/admin.ts keeps the editor off in production until GitHub mode is set up.
  storage:
    process.env.NODE_ENV === "production" && repo
      ? { kind: "github", repo: repo as `${string}/${string}` }
      : { kind: "local" },

  ui: {
    brand: { name: "Portfolio" },
    navigation: {
      "Page content": [
        "profile",
        "tools",
        "cats",
        "about",
        "brands",
        "services",
        "process",
        "experience",
        "projects",
        "contact",
      ],
      Settings: ["settings"],
    },
  },

  singletons: {
    profile: singleton({
      label: "Profile",
      path: "content/profile",
      schema: {
        name: fields.text({ label: "Name", validation: { isRequired: true } }),
        greeting: fields.text({
          label: "Greeting",
          description:
            "Typed out on the landing page, followed by your first name.",
          defaultValue: "Hey, I'm",
        }),
        titles: textList(
          "Titles",
          "Title",
          "Shown under your name, one per line.",
        ),
        offer: fields.text({
          label: "Offer",
          description: "One sentence on what you can do for a client.",
          multiline: true,
        }),
        buttonLabel: fields.text({
          label: "Main button label",
          description:
            "Also shown under your services. Leave empty to hide both.",
        }),
        buttonLink: fields.text({
          label: "Main button link",
          description:
            "#contact jumps to the contact section. A full web address works too.",
          defaultValue: "#contact",
        }),
        workButtonLabel: fields.text({
          label: "Work button label",
          description:
            "The second landing page button. It jumps to your projects. Leave empty to hide it.",
          defaultValue: "See my work",
        }),
        tagline: fields.text({
          label: "Tagline",
          description:
            "Optional extra line under the button. Leave empty to hide it.",
          multiline: true,
        }),
        available: fields.checkbox({
          label: "Available for work",
          description:
            "Ticked shows the green label, unticked shows the red one.",
          defaultValue: true,
        }),
        availableLabel: fields.text({ label: "Available label" }),
        unavailableLabel: fields.text({ label: "Unavailable label" }),
        positions: textList(
          "Current positions",
          "Position",
          "Shown under your status.",
        ),
        nowText: fields.text({
          label: "Now",
          description:
            'What you\'re busy with, such as "Currently building: ...". Leave empty to hide it.',
        }),
        nowDate: fields.date({
          label: "Now: date",
          description:
            "When you last updated the line above. Shown as month and year.",
        }),
      },
    }),

    tools: singleton({
      label: "Tools and logos",
      path: "content/tools",
      schema: {
        items: fields.array(
          fields.object({
            name: fields.text({
              label: "Name",
              validation: { isRequired: true },
            }),
            logo: fields.select({
              label: "Logo",
              description:
                "Not listed? Pick the first option and upload an image below, or leave the name as text.",
              options: [
                { value: "none", label: "No logo from this list" },
                ...toOptions(toolLogos),
              ],
              defaultValue: "none",
            }),
            image: fields.image({
              label: "Your own logo image",
              description:
                "Used instead of the logo above. A square PNG or SVG with a transparent background works best.",
              directory: "public/images/tools",
              publicPath: "/images/tools/",
            }),
          }),
          {
            label: "Tools",
            description:
              "The keycaps on the landing page keyboard, in this order. It fits 23 logos and 6 names without a logo; extra ones are left off.",
            itemLabel: (props) => props.fields.name.value || "New tool",
          },
        ),
      },
    }),

    cats: singleton({
      label: "Cats",
      path: "content/cats",
      schema: {
        loadingText: fields.text({
          label: "Loading text",
          description:
            "Shown above the loading bar while the cats introduce themselves. The dots are added for you. Leave it empty for \"Loading [your first name]'s portfolio\".",
        }),
        directoryLink: fields.text({
          label: "Cat directory: link",
          description:
            "Where the cat face in the top right corner goes, such as /cats. Leave it empty to hide the button.",
        }),
        directoryOpen: fields.checkbox({
          label: "Cat directory: open",
          description:
            "Untick while the directory isn't live yet. The cat face still shows, but its \"Take me there\" button is greyed out and says it's coming soon.",
          defaultValue: false,
        }),
        directoryLabel: fields.text({
          label: "Cat directory: button name",
          description:
            "Shown when hovering over the cat face, and read out to people who can't see it.",
          defaultValue: "Cat directory",
        }),
        directoryTitle: fields.text({
          label: "Cat directory: question",
          description:
            "The heading of the pop-up that asks before leaving the page.",
          defaultValue: "You're about to visit the cat directory",
        }),
        directoryText: fields.text({
          label: "Cat directory: text under the question",
          multiline: true,
        }),
        items: fields.array(
          fields.object({
            name: fields.text({
              label: "Name",
              validation: { isRequired: true },
            }),
            look: fields.select({
              label: "Look",
              options: Object.entries(catLooks).map(([value, { label }]) => ({
                value: value as keyof typeof catLooks,
                label,
              })),
              defaultValue: "black",
            }),
            section: fields.select({
              label: "Where it chills",
              description:
                "The section it sits in further down the page. Cats can share one. They all show up in Contact.",
              options: [
                {
                  value: "none",
                  label: "Only on the landing page and in Contact",
                },
                { value: "about", label: "About (next to Worked with)" },
                { value: "services", label: "Services" },
                { value: "experience", label: "Experience" },
                { value: "caseStudies", label: "Case studies" },
                { value: "projects", label: "Projects" },
              ],
              defaultValue: "none",
            }),
            line: fields.text({
              label: "What it says",
              description:
                "One or two short sentences for its speech bubble. Leave it empty for a quiet cat.",
              multiline: true,
            }),
          }),
          {
            label: "Cats",
            description:
              "They uncover the landing page, then drift around behind it. Leave it empty for a cat-free page.",
            itemLabel: (props) => props.fields.name.value || "New cat",
          },
        ),
      },
    }),

    about: singleton({
      label: "About",
      path: "content/about",
      schema: {
        main: fields.text({ label: "Main paragraph", multiline: true }),
        sub: fields.text({ label: "Sub paragraph", multiline: true }),
      },
    }),

    brands: singleton({
      label: "Worked with",
      path: "content/brands",
      schema: {
        items: fields.array(
          fields.object({
            name: fields.text({
              label: "Name",
              validation: { isRequired: true },
            }),
            logo: fields.image({
              label: "Logo",
              description:
                "A wide PNG, WebP or SVG with a transparent background. It shows in one color until hovered.",
              directory: "public/images/brands",
              publicPath: "/images/brands/",
              validation: { isRequired: true },
            }),
            about: fields.text({
              label: "What they are",
              description:
                "One short line, shown when someone hovers the logo.",
            }),
            role: fields.text({
              label: "Your role",
              description:
                "Optional. Shown under that line, for example Project manager.",
            }),
          }),
          {
            label: "Brands",
            description:
              "The scrolling logo row in About. Leave it empty to hide it.",
            itemLabel: (props) => props.fields.name.value || "New brand",
          },
        ),
      },
    }),

    process: singleton({
      label: "How I work",
      path: "content/process",
      schema: {
        heading: fields.text({
          label: "Heading",
          defaultValue: "How I work",
          validation: { isRequired: true },
        }),
        steps: fields.array(
          fields.object({
            title: fields.text({
              label: "Title",
              description: "One short word, such as Plan.",
              validation: { isRequired: true },
            }),
            text: fields.text({
              label: "Text",
              description: "Two to four words, shown under the title.",
            }),
            icon: fields.select({
              label: "Icon",
              options: toOptions(serviceIcons),
              defaultValue: "star",
            }),
          }),
          {
            label: "Steps",
            description:
              "The row of keys between Services and Experience. Three or four fit best. Leave it empty to hide the row.",
            itemLabel: (props) => props.fields.title.value || "New step",
          },
        ),
      },
    }),

    contact: singleton({
      label: "Contact",
      path: "content/contact",
      schema: {
        heading: fields.text({
          label: "Heading",
          validation: { isRequired: true },
        }),
        subheading: fields.text({ label: "Subheading" }),
        body: fields.text({ label: "Body", multiline: true }),
        email: fields.text({
          label: "Email",
          description:
            "Shown on the page. Messages from the form are sent here too.",
        }),
        formButton: fields.text({
          label: "Form: button label",
          defaultValue: "Send message",
        }),
        formSuccess: fields.text({
          label: "Form: message after sending",
          defaultValue: "Thanks! Your message is on its way.",
        }),
        formError: fields.text({
          label: "Form: message when sending fails",
          description: "Your email address is shown right after this.",
          defaultValue:
            "Sorry, your message couldn't be sent. Please email me instead:",
        }),
        socials: fields.array(
          fields.object({
            platform: fields.select({
              label: "Platform",
              options: toOptions(socialPlatforms),
              defaultValue: "website",
            }),
            url: fields.url({ label: "URL", validation: { isRequired: true } }),
          }),
          {
            label: "Social links",
            itemLabel: (props) =>
              socialPlatforms[props.fields.platform.value].label,
          },
        ),
      },
    }),

    settings: singleton({
      label: "Site settings",
      path: "content/settings",
      schema: {
        title: fields.text({
          label: "Page title",
          description: "Shown in the browser tab and search results.",
          validation: { isRequired: true },
        }),
        description: fields.text({
          label: "Page description",
          description:
            "Shown in search results and link previews. Aim for under 160 characters.",
          multiline: true,
        }),
        socialImage: fields.image({
          label: "Social preview image",
          description:
            "Shown when the site is shared. Best at 1200 x 630. Leave empty to use one made from your name and titles.",
          directory: "public/images/site",
          publicPath: "/images/site/",
        }),
        footerText: fields.text({
          label: "Footer text",
          description: "The © and current year are added for you.",
        }),
      },
    }),
  },

  collections: {
    services: collection({
      label: "Services",
      path: "content/services/*",
      slugField: "title",
      columns: ["order", "published"],
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
          slug: { label: "File name", description: "Not shown on the site." },
        }),
        published: fields.checkbox({
          label: "Published",
          description:
            "Untick to hide this service. With none published, the whole section is hidden.",
          defaultValue: false,
        }),
        order: fields.integer({
          label: "Order",
          description:
            "Lower numbers come first. The first service is shown bigger.",
          defaultValue: 0,
          validation: { isRequired: true },
        }),
        summary: fields.text({ label: "Summary", multiline: true }),
        included: fields.array(
          fields.object({
            label: fields.text({
              label: "Label",
              validation: { isRequired: true },
            }),
            icon: fields.select({
              label: "Icon",
              options: toOptions(serviceIcons),
              defaultValue: "star",
            }),
          }),
          {
            label: "What's included",
            description:
              "Shown as icons. Keep labels to one to three words. Four per service looks best.",
            itemLabel: (props) => props.fields.label.value || "New item",
          },
        ),
        audience: fields.text({
          label: "Who it's for",
          description: "A few words, such as: Small business owners.",
        }),
      },
    }),

    experience: collection({
      label: "Experience",
      path: "content/experience/*",
      slugField: "title",
      columns: ["company", "startDate"],
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
          slug: {
            label: "File name",
            description:
              "Not shown on the site. If it's already taken, add the company name.",
          },
        }),
        company: fields.text({ label: "Company" }),
        link: fields.url({ label: "Link" }),
        startDate: fields.date({
          label: "Start date",
          description: "Only the month and year are shown.",
          validation: { isRequired: true },
        }),
        endDate: fields.date({
          label: "End date",
          description:
            "Leave empty if you still work here. It shows as PRESENT.",
        }),
        short: fields.text({
          label: "One-line summary",
          description:
            "Current roles with number tiles only. Shown above the tiles, with everything else under Show more. Leave empty to show the description there instead.",
        }),
        numbers: fields.array(
          fields.object({
            value: fields.text({
              label: "Number",
              description: 'Such as "82%", "17" or "8h → 4h".',
              validation: { isRequired: true },
            }),
            label: fields.text({
              label: "What the number means",
              description: "A few words.",
              validation: { isRequired: true },
            }),
            visual: fields.select({
              label: "Animation",
              options: [
                { value: "rise", label: 'Bar that fills up (such as "39% → 74%")' },
                { value: "drop", label: 'Bar that shrinks (such as "8h → 4h", or "82%" lower)' },
                { value: "blocks", label: 'One block for each (such as "17")' },
                { value: "none", label: "Just the number" },
              ],
              defaultValue: "none",
            }),
          }),
          {
            label: "Number tiles",
            description:
              "Current roles only. Three look best. Leave empty to show the description and highlights in full.",
            itemLabel: (props) => props.fields.value.value || "New number",
          },
        ),
        description: fields.text({ label: "Description", multiline: true }),
        highlights: textList(
          "Highlights",
          "Highlight",
          "Optional bullet points under the description.",
        ),
        skills: textList("Skills", "Skill"),
      },
    }),

    projects: collection({
      label: "Projects",
      path: "content/projects/*",
      slugField: "title",
      columns: ["order", "published"],
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
          slug: {
            label: "Slug",
            description: "Will be used in the project's web address.",
          },
        }),
        published: fields.checkbox({
          label: "Published",
          description: "Untick to hide this project from the site.",
          defaultValue: true,
        }),
        kind: fields.select({
          label: "Type",
          description:
            "Case studies are work with results and go in Case studies, numbers first. Side projects are things you built and go in Projects, without numbers.",
          options: [
            { value: "caseStudy", label: "Case study" },
            { value: "sideProject", label: "Side project" },
          ],
          defaultValue: "sideProject",
        }),
        order: fields.integer({
          label: "Order",
          description: "Lower numbers come first.",
          defaultValue: 0,
          validation: { isRequired: true },
        }),
        featured: fields.checkbox({
          label: "Featured",
          description:
            "Case studies only. Shown in the card stack at the top of Case studies. Up to three, in order; the rest go under Show more.",
          defaultValue: false,
        }),
        summary: fields.text({ label: "Summary", multiline: true }),
        metric: fields.text({
          label: "Headline number",
          description:
            'Case studies only. The big number on the card, such as "82%", "30" or "8h → 4h". Leave empty to show the cover image or category instead.',
        }),
        metricLabel: fields.text({
          label: "What the number means",
          description:
            'A few words under the number, such as "lower cost per enquiry".',
        }),
        category: fields.text({
          label: "Category",
          description:
            'A few words on what it is. Side projects show it under the title, such as "Online store". Case studies show it as a pill.',
        }),
        cover: fields.image({
          label: "Cover image",
          description:
            "Shown at the top of the details panel (cropped to 3:2), and on the tile as a wide strip when there is no headline number.",
          directory: "public/images/projects",
          publicPath: "/images/projects/",
        }),
        coverAlt: fields.text({
          label: "Cover image description",
          description: "Read out to people who can't see the image.",
        }),
        liveLink: fields.url({ label: "Live link" }),
        repoLink: fields.url({
          label: "Repo link",
          description: "The title links here when there is no live link.",
        }),
        technologies: textList("Technologies", "Technology"),
        problem: fields.text({
          label: "Case study: the problem",
          description:
            "Shown in the project's details panel. Empty ones are hidden.",
          multiline: true,
        }),
        whatIDid: fields.text({
          label: "Case study: what I did",
          multiline: true,
        }),
        result: fields.text({
          label: "Case study: the result",
          multiline: true,
        }),
        role: fields.text({
          label: "Your role",
          description: "Not shown on the site yet.",
        }),
        video: fields.url({
          label: "Video link",
          description:
            "Not shown on the site yet. YouTube, Vimeo or a direct MP4 link.",
        }),
      },
    }),
  },
});

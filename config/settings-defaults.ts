import type { SettingNamespace } from "@prisma/client";

export const DEFAULT_SETTINGS: Record<
  SettingNamespace,
  Record<string, unknown>
> = {
  SITE: {
    name: "SamyaakOS",
    tagline: "Engineering portfolio platform",
  },
  HOMEPAGE: {
    heroTitle: "SamyaakOS",
    heroSubtitle: "Engineering portfolio platform",
    heroDescription: "",
    heroCtaLabel: "View Projects",
    heroCtaHref: "/projects",
    featuredProjectIds: [],
  },
  BOOT: {
    lines: ["Initializing SamyaakOS…", "Loading content graph…"],
    delayMs: 800,
    enabled: true,
  },
  NAVIGATION: {
    showHeader: true,
    showFooter: true,
    showCommandPalette: true,
  },
  SEO: {
    siteTitle: "SamyaakOS",
    siteDescription: "Engineering portfolio",
    robotsIndex: true,
  },
  THEME: {
    primaryColor: "#0ea5e9",
    accentColor: "#8b5cf6",
    darkModeDefault: true,
  },
  CONTACT: {
    email: "",
    location: "",
    githubUrl: "",
    linkedInUrl: "",
  },
  TERMINAL: {
    prompt: "samyaak@os:~$",
    welcomeMessage: "Type 'help' for available commands.",
    enabled: true,
    commands: [],
  },
  PORTFOLIO: {
    showSkills: true,
    showTechnologies: true,
    showExperience: true,
    showAchievements: true,
    showArticles: true,
    showVideos: true,
    showActivityFeed: true,
  },
};

export function flattenSettingsForSeed(
  namespace: SettingNamespace,
): { namespace: SettingNamespace; key: string; value: { value: unknown } }[] {
  const settings = DEFAULT_SETTINGS[namespace];
  return Object.entries(settings).map(([key, value]) => ({
    namespace,
    key,
    value: { value },
  }));
}

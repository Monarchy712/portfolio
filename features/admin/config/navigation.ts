import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  FileText,
  FolderKanban,
  ImageIcon,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
  Video,
} from "lucide-react";
import { ADMIN_PREFIX } from "@/config/constants";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  group?: string;
};

export const adminNavItems: AdminNavItem[] = [
  { href: ADMIN_PREFIX, label: "Dashboard", icon: LayoutDashboard },
  {
    href: `${ADMIN_PREFIX}/projects`,
    label: "Projects",
    icon: FolderKanban,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/activities`,
    label: "Activities",
    icon: Activity,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/skills`,
    label: "Skills",
    icon: Sparkles,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/technologies`,
    label: "Technologies",
    icon: Cpu,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/achievements`,
    label: "Achievements",
    icon: Award,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/experience`,
    label: "Experience",
    icon: Briefcase,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/articles`,
    label: "Articles",
    icon: BookOpen,
    group: "Content",
  },
  {
    href: `${ADMIN_PREFIX}/videos`,
    label: "Videos",
    icon: Video,
    group: "Content",
  },
  { href: `${ADMIN_PREFIX}/media`, label: "Media", icon: ImageIcon },
  { href: `${ADMIN_PREFIX}/resume`, label: "Resume", icon: FileText },
  { href: `${ADMIN_PREFIX}/search`, label: "Search", icon: Search },
  { href: `${ADMIN_PREFIX}/settings`, label: "Settings", icon: Settings },
];

export const settingsSections = [
  {
    href: `${ADMIN_PREFIX}/settings/site`,
    title: "Site",
    description: "Portfolio name, tagline, and branding",
  },
  {
    href: `${ADMIN_PREFIX}/settings/homepage`,
    title: "Homepage",
    description: "Hero text, featured sections, homepage layout",
  },
  {
    href: `${ADMIN_PREFIX}/settings/boot`,
    title: "Boot sequence",
    description: "Terminal boot animation content and timing",
  },
  {
    href: `${ADMIN_PREFIX}/settings/navigation`,
    title: "Navigation",
    description: "Header, footer, palette items, and command actions",
  },
  {
    href: `${ADMIN_PREFIX}/settings/seo`,
    title: "SEO",
    description: "Global metadata and social previews",
  },
  {
    href: `${ADMIN_PREFIX}/settings/theme`,
    title: "Theme",
    description: "Colors, typography tokens, appearance",
  },
  {
    href: `${ADMIN_PREFIX}/settings/contact`,
    title: "Contact",
    description: "Contact links and social profiles",
  },
  {
    href: `${ADMIN_PREFIX}/settings/terminal`,
    title: "Terminal",
    description: "Command palette prompt and welcome message",
  },
  {
    href: `${ADMIN_PREFIX}/settings/portfolio`,
    title: "Portfolio",
    description: "Which sections appear on the public site",
  },
];

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ADMIN_PREFIX } from "@/config/constants";

const sections = [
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
    description: "Header, footer, and palette navigation items",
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
    description: "Contact page copy, links, and form settings",
  },
];

export default function SettingsIndexPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Everything visible on the public site is configured here.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="transition-colors hover:bg-muted/30">
              <CardHeader>
                <CardTitle className="text-base">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {section.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

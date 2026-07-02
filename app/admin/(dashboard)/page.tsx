import Link from "next/link";
import { dashboardService } from "@/server/services/dashboard.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/features/admin/components/page-header";
import { ADMIN_PREFIX } from "@/config/constants";

export default async function AdminDashboardPage() {
  const stats = await dashboardService.getStats();

  const cards = [
    { label: "Projects", value: stats.projects, href: `${ADMIN_PREFIX}/projects` },
    { label: "Published", value: stats.publishedProjects, href: `${ADMIN_PREFIX}/projects` },
    { label: "Drafts", value: stats.draftProjects, href: `${ADMIN_PREFIX}/projects` },
    { label: "Activities", value: stats.activities, href: `${ADMIN_PREFIX}/activities` },
    { label: "Skills", value: stats.skills, href: `${ADMIN_PREFIX}/skills` },
    { label: "Technologies", value: stats.technologies, href: `${ADMIN_PREFIX}/technologies` },
    { label: "Achievements", value: stats.achievements, href: `${ADMIN_PREFIX}/achievements` },
    { label: "Experience", value: stats.experience, href: `${ADMIN_PREFIX}/experience` },
    { label: "Articles", value: stats.articles, href: `${ADMIN_PREFIX}/articles` },
    { label: "Videos", value: stats.videos, href: `${ADMIN_PREFIX}/videos` },
    { label: "Media", value: stats.media, href: `${ADMIN_PREFIX}/media` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Operating system for your portfolio content."
      >
        <Button asChild variant="outline" size="sm">
          <Link href={`${ADMIN_PREFIX}/search`}>Open search</Link>
        </Button>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-3xl font-bold tabular-nums">
                {stat.value}
              </span>
              <Button asChild variant="outline" size="sm">
                <Link href={stat.href}>Manage</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

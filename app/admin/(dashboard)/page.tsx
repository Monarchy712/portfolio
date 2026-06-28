import Link from "next/link";
import prisma from "@/database/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ADMIN_PREFIX } from "@/config/constants";

export default async function AdminDashboardPage() {
  const [projects, activities, media, published] = await Promise.all([
    prisma.project.count({ where: { deletedAt: null } }),
    prisma.activity.count({ where: { deletedAt: null } }),
    prisma.mediaAsset.count({ where: { deletedAt: null } }),
    prisma.project.count({
      where: { deletedAt: null, status: "PUBLISHED" },
    }),
  ]);

  const stats = [
    { label: "Projects", value: projects, href: `${ADMIN_PREFIX}/projects` },
    {
      label: "Published projects",
      value: published,
      href: `${ADMIN_PREFIX}/projects`,
    },
    {
      label: "Activities",
      value: activities,
      href: `${ADMIN_PREFIX}/activities`,
    },
    { label: "Media assets", value: media, href: `${ADMIN_PREFIX}/media` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Operating system for your portfolio content.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-3xl font-bold">{stat.value}</span>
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

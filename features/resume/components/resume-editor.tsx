"use client";

import { useState } from "react";
import type { Resume, ResumeEntry } from "@prisma/client";
import { updateResumeAction } from "@/features/resume/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ResumeWithEntries = Resume & { entries: ResumeEntry[] };

export function ResumeEditor({ resume }: { resume: ResumeWithEntries }) {
  const [form, setForm] = useState({
    id: resume.id,
    headline: resume.headline,
    summary: resume.summary,
    contactEmail: resume.contactEmail ?? "",
    contactPhone: resume.contactPhone ?? "",
    location: resume.location ?? "",
    websiteUrl: resume.websiteUrl ?? "",
  });
  const [message, setMessage] = useState<string | null>(null);

  async function save() {
    const result = await updateResumeAction({
      ...form,
      contactEmail: form.contactEmail || null,
      contactPhone: form.contactPhone || null,
      location: form.location || null,
      websiteUrl: form.websiteUrl || null,
    });
    setMessage(result.success ? "Saved" : result.error);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Resume</h1>
        <p className="text-sm text-muted-foreground">
          Structured resume content for the public resume page.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              value={form.headline}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, headline: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="summary">Summary</Label>
            <Textarea
              id="summary"
              rows={6}
              value={form.summary}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, summary: e.target.value }))
              }
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Email</Label>
              <Input
                id="contactEmail"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, contactEmail: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, location: e.target.value }))
                }
              />
            </div>
          </div>
          {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
          <Button onClick={save}>Save resume</Button>
        </CardContent>
      </Card>
      {resume.entries.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Entries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            {resume.entries.map((entry) => (
              <div key={entry.id}>
                {entry.sectionType}: {entry.title}
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

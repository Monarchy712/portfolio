"use client";

import { useState } from "react";
import type { NavigationAction, NavigationItem } from "@prisma/client";
import {
  createNavigationItemAction,
  deleteNavigationItemAction,
  createNavigationActionAction,
  deleteNavigationActionAction,
} from "@/features/settings/actions";
import { PageHeader } from "@/features/admin/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  initialItems: NavigationItem[];
  initialActions: NavigationAction[];
};

export function NavigationSettingsEditor({
  initialItems,
  initialActions,
}: Props) {
  const [items, setItems] = useState(initialItems);
  const [actions, setActions] = useState(initialActions);
  const [itemDraft, setItemDraft] = useState({
    label: "",
    href: "",
    location: "HEADER" as const,
  });
  const [actionDraft, setActionDraft] = useState({
    label: "",
    href: "",
    description: "",
  });

  async function addItem() {
    const result = await createNavigationItemAction({
      ...itemDraft,
      sortOrder: items.length,
      visible: true,
    });
    if (result.success) {
      setItems((prev) => [...prev, result.data]);
      setItemDraft({ label: "", href: "", location: "HEADER" });
    }
  }

  async function addAction() {
    const result = await createNavigationActionAction({
      ...actionDraft,
      sortOrder: actions.length,
    });
    if (result.success) {
      setActions((prev) => [...prev, result.data]);
      setActionDraft({ label: "", href: "", description: "" });
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title="Navigation"
        description="Header/footer links and searchable command palette actions."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Navigation items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <div>
                <span className="font-medium">{item.label}</span>
                <span className="ml-2 text-muted-foreground">
                  {item.location} · {item.href}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  const result = await deleteNavigationItemAction(item.id);
                  if (result.success) {
                    setItems((prev) => prev.filter((i) => i.id !== item.id));
                  }
                }}
              >
                Remove
              </Button>
            </div>
          ))}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>Label</Label>
              <Input
                value={itemDraft.label}
                onChange={(e) =>
                  setItemDraft((p) => ({ ...p, label: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Href</Label>
              <Input
                value={itemDraft.href}
                onChange={(e) =>
                  setItemDraft((p) => ({ ...p, href: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Location</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                value={itemDraft.location}
                onChange={(e) =>
                  setItemDraft((p) => ({
                    ...p,
                    location: e.target.value as "HEADER",
                  }))
                }
              >
                <option value="HEADER">Header</option>
                <option value="FOOTER">Footer</option>
                <option value="SIDEBAR">Sidebar</option>
                <option value="PALETTE">Palette</option>
              </select>
            </div>
          </div>
          <Button type="button" onClick={addItem}>
            Add navigation item
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {actions.map((action) => (
            <div
              key={action.id}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <div>
                <span className="font-medium">{action.label}</span>
                <span className="ml-2 text-muted-foreground">{action.href}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  const result = await deleteNavigationActionAction(action.id);
                  if (result.success) {
                    setActions((prev) =>
                      prev.filter((a) => a.id !== action.id),
                    );
                  }
                }}
              >
                Remove
              </Button>
            </div>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Label</Label>
              <Input
                value={actionDraft.label}
                onChange={(e) =>
                  setActionDraft((p) => ({ ...p, label: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Href</Label>
              <Input
                value={actionDraft.href}
                onChange={(e) =>
                  setActionDraft((p) => ({ ...p, href: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Input
              value={actionDraft.description}
              onChange={(e) =>
                setActionDraft((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>
          <Button type="button" onClick={addAction}>
            Add search action
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

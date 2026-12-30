import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CopyIcon, EditIcon, MoreVerticalIcon, PauseIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { ActionMenu } from "./ActionMenu";

const meta: Meta<typeof ActionMenu> = {
  title: "Core Components/Actions/ActionMenu",
  component: ActionMenu,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof ActionMenu>;

export const Default: Story = {
  name: "Default",
  tags: ["!dev"],
  parameters: { layout: "padded" },
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      // Give the canvas room so the open menu is not clipped.
      <div style={{ minHeight: "260px", paddingBottom: "var(--space-8)" }}>
        {/* Anchor wraps only the trigger so the menu docks to it. */}
        <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
          <IconButton
            ariaLabel="Job options"
            variant="bordered"
            icon={<MoreVerticalIcon size="sm" />}
            active={open}
            onClick={() => setOpen((v) => !v)}
          />
          <ActionMenu
            open={open}
            onOpenChange={setOpen}
            align="left"
            ariaLabel="Job options"
            items={[
              { id: "edit", label: "Edit role", icon: <EditIcon size="sm" />, onSelect: () => {} },
              { id: "copy", label: "Copy link", subtitle: "Share externally", icon: <CopyIcon size="sm" />, onSelect: () => {} },
              { id: "pause", label: "Pause hiring", icon: <PauseIcon size="sm" />, dividerBefore: true, variant: "danger", onSelect: () => {} },
            ]}
          />
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Wait for the menu and its Escape listener to mount.
    await expect(await canvas.findByRole("menu")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(canvas.queryByRole("menu")).toBeNull();
    });
    const trigger = canvas.getByRole("button", { name: "Job options" });
    await userEvent.click(trigger);
    const menu = await canvas.findByRole("menu");
    await expect(menu).toBeInTheDocument();
    await userEvent.click(within(menu).getByRole("menuitem", { name: /Edit role/i }));
    await waitFor(() => {
      expect(canvas.queryByRole("menu")).toBeNull();
    });
  },
};

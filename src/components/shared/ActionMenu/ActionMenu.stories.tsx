import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon, EditIcon, MoreVerticalIcon, PauseIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { ActionMenu } from "./ActionMenu";

const meta: Meta<typeof ActionMenu> = {
  title: "Actions/ActionMenu",
  component: ActionMenu,
};

export default meta;
type Story = StoryObj<typeof ActionMenu>;

export const Interactive: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div style={{ position: "relative", minHeight: "220px", display: "flex", alignItems: "flex-start" }}>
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
    );
  },
};

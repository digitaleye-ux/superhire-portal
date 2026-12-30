import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { ConfirmDialog } from "./ConfirmDialog";

const meta: Meta<typeof ConfirmDialog> = {
  title: "Core Components/Overlays/ConfirmDialog",
  component: ConfirmDialog,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="danger-secondary" onClick={() => setOpen(true)}>
          Remove team member
        </Button>
        <ConfirmDialog
          open={open}
          variant="danger"
          title="Remove team member?"
          description="They will immediately lose access to all roles and candidates."
          confirmLabel="Remove"
          onConfirm={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </>
    );
  },
};

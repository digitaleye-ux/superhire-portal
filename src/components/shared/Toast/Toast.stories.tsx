import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Toaster, toast } from "./Toast";

const meta: Meta<typeof Toaster> = {
  title: "Feedback/Toast",
  component: Toaster,
};

export default meta;
type Story = StoryObj<typeof Toaster>;

export const Triggers: Story = {
  render: () => (
    <>
      <Toaster />
      <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
        <Button size="sm" onClick={() => toast.success("Candidate saved")}>Success</Button>
        <Button size="sm" variant="danger-secondary" onClick={() => toast.error("Failed to save")}>Error</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.warning("1 slot remaining")}>Warning</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.info("Review in progress")}>Info</Button>
      </div>
    </>
  ),
};

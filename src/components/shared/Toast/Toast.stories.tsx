import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/shared/Button";
import { Toaster, toast } from "./Toast";

const meta: Meta<typeof Toaster> = {
  title: "Core Components/Overlays/Toast",
  component: Toaster,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Toaster>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Success" }));
    await expect(await body.findByText("Candidate saved")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Error" }));
    await expect(await body.findByText("Failed to save")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Warning" }));
    await expect(await body.findByText("1 slot remaining")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Info" }));
    await expect(await body.findByText("Review in progress")).toBeInTheDocument();
  },
};

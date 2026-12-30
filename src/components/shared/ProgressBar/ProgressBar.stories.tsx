import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressBar } from "./ProgressBar";

const meta: Meta<typeof ProgressBar> = {
  title: "Core Components/Data & Status/ProgressBar",
  component: ProgressBar,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "360px" }}>
      <ProgressBar label="Profile completion" value={72} showValue variant="brand" />
      <ProgressBar label="KYC verified" value={100} showValue variant="success" />
      <ProgressBar label="Job slots used" value={80} showValue variant="warning" />
      <ProgressBar label="Quota exceeded" value={96} showValue variant="danger" />
      <ProgressBar label="Uploading resume..." indeterminate variant="info" />
    </div>
  ),
};

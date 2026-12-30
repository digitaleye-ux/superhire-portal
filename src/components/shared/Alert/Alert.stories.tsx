import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Core Components/Data & Status/Alert",
  component: Alert,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", maxWidth: "560px" }}>
      <Alert variant="neutral" title="Note" description="Payout cycles close on the 25th of every month." />
      <Alert variant="info" title="KYC under review" description="Verification usually takes 1–2 business days." />
      <Alert variant="success" title="Bank account verified" description="You are ready to receive payouts." />
      <Alert variant="warning" title="Plan limit approaching" description="You have 1 job slot remaining on your current plan." dismissible onDismiss={() => {}} />
      <Alert
        variant="danger"
        title="Payment failed"
        description="Please update your billing method to avoid interruption."
        action={<Button size="xs" variant="secondary">Update card</Button>}
      />
    </div>
  ),
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { MailIcon } from "@/components/shared/Icon";
import { Input } from "./Input";

const meta: Meta<typeof Input> = {
  title: "Core Components/Forms/Input",
  component: Input,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "360px" }}>
      <Input label="Work email" placeholder="name@company.com" leadingIcon={<MailIcon size="sm" />} hint="We never share your email." />
      <Input label="Phone" prefix="+91" placeholder="98765 43210" size="md" optional />
      <Input label="IFSC code" mono defaultValue="HDFC0001234" size="sm" />
      <Input label="CTC" suffix="LPA" defaultValue="42" error="Value must be between 1 and 200." />
      <Input label="Disabled field" defaultValue="Locked value" disabled />
    </div>
  ),
};

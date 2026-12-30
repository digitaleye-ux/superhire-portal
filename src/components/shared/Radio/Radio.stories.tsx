import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Radio } from "./Radio";

const meta: Meta<typeof Radio> = {
  title: "Core Components/Forms/Radio",
  component: Radio,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof Radio>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [method, setMethod] = useState("bank");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        <Radio name="payout" label="Bank transfer" checked={method === "bank"} onChange={() => setMethod("bank")} />
        <Radio name="payout" label="UPI" checked={method === "upi"} onChange={() => setMethod("upi")} />
        <Radio name="payout" label="International wire (unavailable)" disabled />
      </div>
    );
  },
};

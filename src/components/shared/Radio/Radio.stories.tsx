import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Radio } from "./Radio";

const meta: Meta<typeof Radio> = {
  title: "Forms/Radio",
  component: Radio,
};

export default meta;
type Story = StoryObj<typeof Radio>;

export const Group: Story = {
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

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { RollingNumber } from "./RollingNumber";

const meta: Meta<typeof RollingNumber> = {
  title: "Core Components/Data & Status/RollingNumber",
  component: RollingNumber,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof RollingNumber>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [val, setVal] = useState(125000);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
        <span className="text-style-heading-1">
          <RollingNumber value={`₹${val.toLocaleString("en-IN")}`} />
        </span>
        <Button size="sm" variant="secondary" onClick={() => setVal((n) => n + 15000)}>
          +15,000
        </Button>
      </div>
    );
  },
};

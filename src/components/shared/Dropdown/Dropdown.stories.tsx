import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Dropdown } from "./Dropdown";

const OPTIONS = [
  { value: "eng", label: "Engineering" },
  { value: "design", label: "Product Design" },
  { value: "pm", label: "Product Management" },
  { value: "ops", label: "Operations", disabled: true },
];

const meta: Meta<typeof Dropdown> = {
  title: "Forms/Dropdown",
  component: Dropdown,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Dropdown>;

export const FilterAndForm: Story = {
  render: () => {
    const [multi, setMulti] = useState<string[]>(["eng"]);
    const [single, setSingle] = useState<string[]>(["design"]);
    return (
      <div style={{ display: "flex", gap: "var(--space-6)", minHeight: "220px", alignItems: "flex-start" }}>
        <Dropdown label="Department" variant="filter" options={OPTIONS} selected={multi} onChange={setMulti} />
        <Dropdown
          label="Primary function"
          variant="form"
          size="md"
          multiple={false}
          singleShowsValue
          options={OPTIONS}
          selected={single}
          onChange={setSingle}
        />
      </div>
    );
  },
};

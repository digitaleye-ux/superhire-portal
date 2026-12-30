import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Dropdown } from "./Dropdown";

const OPTIONS = [
  { value: "eng", label: "Engineering" },
  { value: "design", label: "Product Design" },
  { value: "pm", label: "Product Management" },
  { value: "ops", label: "Operations", disabled: true },
];

const meta: Meta<typeof Dropdown> = {
  title: "Core Components/Forms/Dropdown",
  component: Dropdown,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Dropdown>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /^Department/i });
    await userEvent.click(trigger);
    const listbox = canvas.getByRole("listbox");
    await expect(listbox).toBeInTheDocument();
    await userEvent.click(within(listbox).getByRole("checkbox", { name: /Product Management/i }));
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("listbox")).toBeNull();
    const clearBtn = canvas.getByRole("button", { name: /Clear Department/i });
    await userEvent.click(clearBtn);
    await expect(canvas.queryByRole("button", { name: /Clear Department/i })).toBeNull();
  },
};

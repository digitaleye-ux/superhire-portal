import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SearchInput } from "./SearchInput";

const meta: Meta<typeof SearchInput> = {
  title: "Core Components/Forms/SearchInput",
  component: SearchInput,
  tags: ["!autodocs"],
};

export default meta;
type Story = StoryObj<typeof SearchInput>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [query, setQuery] = useState("Frontend");
    return (
      <SearchInput
        value={query}
        placeholder="Search roles, skills, or companies..."
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox");
    await expect(input).toHaveValue("Frontend");
    const clearBtn = canvas.getByRole("button", { name: /clear/i });
    await userEvent.click(clearBtn);
    await expect(input).toHaveValue("");
    await userEvent.type(input, "Staff Engineer");
    await expect(input).toHaveValue("Staff Engineer");
  },
};

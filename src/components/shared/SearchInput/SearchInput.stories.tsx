import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchInput } from "./SearchInput";

const meta: Meta<typeof SearchInput> = {
  title: "Forms/SearchInput",
  component: SearchInput,
};

export default meta;
type Story = StoryObj<typeof SearchInput>;

export const Interactive: Story = {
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
};

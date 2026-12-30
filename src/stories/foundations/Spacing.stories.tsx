import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spacing as SpacingStory } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Spacing",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const Spacing: StoryObj = {
  name: "Spacing",
  render: SpacingStory.render,
};

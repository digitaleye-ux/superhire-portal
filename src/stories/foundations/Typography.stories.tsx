import type { Meta, StoryObj } from "@storybook/react-vite";
import { Typography as TypographyStory } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Typography",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const Typography: StoryObj = {
  name: "Typography",
  render: TypographyStory.render,
};

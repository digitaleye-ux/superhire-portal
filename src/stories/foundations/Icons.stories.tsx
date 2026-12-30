import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icons as IconsStory } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Icons",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const Icons: StoryObj = {
  name: "Icons",
  render: IconsStory.render,
};

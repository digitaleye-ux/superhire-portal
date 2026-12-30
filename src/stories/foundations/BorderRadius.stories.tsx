import type { Meta, StoryObj } from "@storybook/react-vite";
import { Radius as RadiusStory } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Border Radius",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const BorderRadius: StoryObj = {
  name: "Border Radius",
  render: RadiusStory.render,
};

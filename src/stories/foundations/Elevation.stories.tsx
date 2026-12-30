import type { Meta, StoryObj } from "@storybook/react-vite";
import { Elevation as ElevationStory } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Elevation",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const Elevation: StoryObj = {
  name: "Elevation",
  render: ElevationStory.render,
};

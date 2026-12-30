import type { Meta, StoryObj } from "@storybook/react-vite";
import { Motion as MotionStory } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Motion",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const Motion: StoryObj = {
  name: "Motion",
  render: MotionStory.render,
};

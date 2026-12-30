import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorPalette } from "./foundationsContent";

const meta: Meta = {
  title: "Foundations/Colors",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;

export const Colors: StoryObj = {
  name: "Colors",
  render: ColorPalette.render,
};

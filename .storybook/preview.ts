import type { Preview } from "@storybook/react-vite";
import "../src/index.css";
import "./preview.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "error",
    },
    options: {
      storySort: {
        order: [
          "Welcome",
          "Foundations",
          "Components",
          [
            "Actions",
            "Forms",
            "Data Display",
            "Navigation",
            "Layout",
            "Feedback",
            "Overlays",
          ],
        ],
        method: "alphabetical",
      },
    },
  },
};

export default preview;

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
          [
            "Colors",
            "Typography",
            "Spacing",
            "Icons",
            "Border Radius",
            "Elevation",
            "Motion",
          ],
          "Core Components",
          [
            "Actions",
            "Forms",
            "Navigation",
            "Containers",
            "Overlays",
            "Data & Status",
          ],
          "Domain Patterns",
        ],
        method: "alphabetical",
      },
    },
  },
};

export default preview;

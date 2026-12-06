import type { Preview } from "@storybook/react";
import "../src/styles/site.css";
import "../src/styles/issuing-v1.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;

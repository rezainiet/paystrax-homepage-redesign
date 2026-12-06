import type { Meta, StoryObj } from "@storybook/react";
import { Header } from "../src/components/Header";

const meta: Meta<typeof Header> = {
  title: "Baseline/Header",
  component: Header,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof Header>;

export const Default: Story = {};

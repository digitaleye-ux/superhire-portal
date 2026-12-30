import type { Meta, StoryObj } from "@storybook/react-vite";
import { PANEL_CANDIDATES, buildDetail } from "@/proto/candidate-panel/data";
import { ProfileHorizontalPills } from "./ProfileHorizontalPills";

const detail = buildDetail(PANEL_CANDIDATES[0]);

const meta: Meta<typeof ProfileHorizontalPills> = {
  title: "Domain Patterns/ProfileHorizontalPills",
  component: ProfileHorizontalPills,
  tags: ["!autodocs"],
  args: {
    detail,
  },
  decorators: [
    (Story) => (
      <div style={{ height: 560, maxWidth: 520 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProfileHorizontalPills>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",};

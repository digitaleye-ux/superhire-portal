import type { Meta, StoryObj } from "@storybook/react-vite";
import { Milestone, MilestoneTimeline } from "./Milestone";

const meta: Meta<typeof Milestone> = {
  title: "Components/Data Display/Milestone",
  component: Milestone,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Milestone>;

export const Default: Story = {
  name: "Default",
  render: () => (
    <div style={{ width: "360px" }}>
      <MilestoneTimeline>
        <Milestone title="Submitted" variant="completed" date="12 Dec" outcome="Reviewed by SuperHire" connectorDone />
        <Milestone title="Employer interview" variant="current" date="18 Dec" description="Round 2 scheduled." />
        <Milestone title="Offer extended" variant="upcoming" isLast />
      </MilestoneTimeline>
    </div>
  ),
};

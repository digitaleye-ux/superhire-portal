import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./Card";

const meta: Meta<typeof Card> = {
  title: "Display/Card",
  component: Card,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Variants: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(180px, 1fr))", gap: "var(--space-4)" }}>
      <Card variant="default" padding="md">
        <Card.Header><div className="text-style-label-2">Default</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Surface container</div></Card.Body>
      </Card>
      <Card variant="subtle" padding="md">
        <Card.Header><div className="text-style-label-2">Subtle</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Inset surface</div></Card.Body>
      </Card>
      <Card variant="interactive" padding="md" selected>
        <Card.Header><div className="text-style-label-2">Interactive</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Selected state</div></Card.Body>
      </Card>
    </div>
  ),
};

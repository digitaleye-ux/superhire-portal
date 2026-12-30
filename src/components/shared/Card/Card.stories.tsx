import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./Card";

const meta: Meta<typeof Card> = {
  title: "Core Components/Containers/Card",
  component: Card,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Card>;

/** Every Card surface variant in one view: default, subtle, interactive (selected), and compact shell. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(180px, 1fr))", gap: "var(--space-4)" }}>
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
      <Card variant="compact" padding="md" interactive>
        <Card.Header><div className="text-style-label-2">Compact shell</div></Card.Header>
        <Card.Body><div className="text-style-body-2">Shared record-card shell</div></Card.Body>
      </Card>
    </div>
  ),
};

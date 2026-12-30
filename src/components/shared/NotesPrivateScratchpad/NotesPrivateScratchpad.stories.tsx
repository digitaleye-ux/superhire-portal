import type { Meta, StoryObj } from "@storybook/react-vite";
import { PANEL_CANDIDATES, buildDetail } from "@/proto/candidate-panel/data";
import { NotesPrivateScratchpad } from "./NotesPrivateScratchpad";

const detail = buildDetail(PANEL_CANDIDATES[0]);

const meta: Meta<typeof NotesPrivateScratchpad> = {
  title: "Domain Patterns/NotesPrivateScratchpad",
  component: NotesPrivateScratchpad,
  tags: ["!autodocs"],
  args: {
    detail,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof NotesPrivateScratchpad>;

const sectionLabel: React.CSSProperties = {
  color: "var(--color-fg-tertiary)",
  marginBottom: "var(--space-2)",
};

/** Both NotesPrivateScratchpad configurations in one view; each instance owns its own note state. */
export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <div className="text-style-label-3" style={sectionLabel}>Default</div>
        <NotesPrivateScratchpad detail={detail} />
      </div>

      <div>
        <div className="text-style-label-3" style={sectionLabel}>Without visibility toggle</div>
        <NotesPrivateScratchpad
          detail={detail}
          allowVisibilityToggle={false}
          title="Interview notes"
          description="Private to your team."
        />
      </div>
    </div>
  ),
};

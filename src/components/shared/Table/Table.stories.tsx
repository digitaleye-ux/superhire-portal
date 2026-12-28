import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@/components/shared/Badge";
import { Table } from "./Table";

interface Row {
  id: string;
  name: string;
  role: string;
  status: string;
  ctc: string;
}

const ROWS: Row[] = [
  { id: "1", name: "Asha Rao", role: "Senior Frontend Engineer", status: "Shortlisted", ctc: "₹38 LPA" },
  { id: "2", name: "Vikram Sen", role: "Staff Designer", status: "Interview", ctc: "₹46 LPA" },
  { id: "3", name: "Meera Nair", role: "Backend Engineer", status: "Joined", ctc: "₹32 LPA" },
];

const meta: Meta<typeof Table> = {
  title: "Components/Data Display/Table",
  component: Table,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Table<Row>>;

export const Default: Story = {
  name: "Default",
  render: () => (
    <div style={{ width: "680px", maxWidth: "100%" }}>
      <Table
        data={ROWS}
        getRowKey={(r) => r.id}
        columns={[
          { key: "name", header: "Candidate", render: (r) => r.name },
          { key: "role", header: "Role", render: (r) => r.role },
          { key: "status", header: "Status", render: (r) => <Badge variant="brand" size="sm">{r.status}</Badge> },
          { key: "ctc", header: "CTC", numeric: true, render: (r) => r.ctc },
        ]}
      />
    </div>
  ),
};

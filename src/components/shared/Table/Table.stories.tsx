import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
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
  title: "Core Components/Data & Status/Table",
  component: Table,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Table<Row>>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [sortKey, setSortKey] = useState<string>("name");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
    const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null);
    const sorted = [...ROWS].sort((a, b) => {
      const av = a[sortKey as keyof Row] ?? "";
      const bv = b[sortKey as keyof Row] ?? "";
      return sortDirection === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return (
      <div style={{ width: "680px", maxWidth: "100%" }}>
        <Table
          data={sorted}
          getRowKey={(r) => r.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={(key) => {
            if (key === sortKey) {
              setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
            } else {
              setSortKey(key);
              setSortDirection("asc");
            }
          }}
          selectedRowKey={selectedRowKey}
          onRowClick={(r) => setSelectedRowKey(r.id)}
          columns={[
            { key: "name", header: "Candidate", sortable: true, render: (r) => r.name },
            { key: "role", header: "Role", render: (r) => r.role },
            { key: "status", header: "Status", render: (r) => <Badge variant="brand" size="sm">{r.status}</Badge> },
            { key: "ctc", header: "CTC", numeric: true, sortable: true, render: (r) => r.ctc },
          ]}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sortBtn = canvas.getByRole("button", { name: /Candidate/i });
    await userEvent.click(sortBtn);
    await expect(sortBtn.closest("th")).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(canvas.getByText("Asha Rao"));
  },
};

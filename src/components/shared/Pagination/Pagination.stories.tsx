import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Core Components/Navigation/Pagination",
  component: Pagination,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    return (
      <div style={{ width: "640px", maxWidth: "100%" }}>
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={148}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={setPage}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nextBtn = canvas.getByRole("button", { name: /next/i });
    await userEvent.click(nextBtn);
    const page2 = canvas.getByRole("button", { name: "2" });
    await expect(page2).toHaveAttribute("aria-current", "page");
    const prevBtn = canvas.getByRole("button", { name: /prev/i });
    await userEvent.click(prevBtn);
    await expect(canvas.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
  },
};

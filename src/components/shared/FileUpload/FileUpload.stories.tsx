import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FileUpload } from "./FileUpload";

const meta: Meta<typeof FileUpload> = {
  title: "Core Components/Forms/FileUpload",
  component: FileUpload,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof FileUpload>;

export const Default: Story = {
  tags: ["!dev"],
  name: "Default",
  render: () => {
    const [file, setFile] = useState<File | null>(null);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "420px" }}>
        <FileUpload
          label="Candidate resume"
          value={file}
          onChange={setFile}
          accept=".pdf,.docx"
          description="PDF or DOCX, up to 5 MB"
        />
        <FileUpload
          label="Error state"
          value={null}
          onChange={() => {}}
          error="Only PDF and DOCX files are supported."
          compact
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(["resume content"], "aarav-mehta-resume.pdf", {
      type: "application/pdf",
    });
    await userEvent.upload(input, mockFile);
    await expect(canvas.getByText("aarav-mehta-resume.pdf")).toBeInTheDocument();
  },
};

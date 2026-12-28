import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileUpload } from "./FileUpload";

const meta: Meta<typeof FileUpload> = {
  title: "Components/Forms/FileUpload",
  component: FileUpload,
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof FileUpload>;

export const Default: Story = {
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
};

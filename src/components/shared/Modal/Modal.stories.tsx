import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Modal } from "./Modal";

const meta: Meta<typeof Modal> = {
  title: "Feedback/Modal",
  component: Modal,
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal open={open} onClose={() => setOpen(false)} ariaLabel="Invite member" size="sm">
          <Modal.Header><h2 className="text-style-heading-4" style={{ margin: 0 }}>Invite member</h2></Modal.Header>
          <Modal.Body><p className="text-style-body-2" style={{ margin: 0 }}>Accessible modal dialog with focus trap and portal.</p></Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Send invite</Button>
          </Modal.Footer>
        </Modal>
      </>
    );
  },
};

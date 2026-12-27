import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/Button";
import { Drawer } from "./Drawer";

const meta: Meta<typeof Drawer> = {
  title: "Feedback/Drawer",
  component: Drawer,
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const OverlayDrawer: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer.Overlay open={open} onClose={() => setOpen(false)} ariaLabel="Job details">
          <Drawer.Header><h2 className="text-style-heading-4" style={{ margin: 0 }}>Job details</h2></Drawer.Header>
          <Drawer.Body><p className="text-style-body-2" style={{ margin: 0 }}>Slide-over panel with portal and focus trap.</p></Drawer.Body>
          <Drawer.Footer><Button variant="secondary" onClick={() => setOpen(false)}>Close</Button></Drawer.Footer>
        </Drawer.Overlay>
      </>
    );
  },
};

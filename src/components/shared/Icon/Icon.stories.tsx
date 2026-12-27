import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BriefcaseBusinessIcon,
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "./Icon";

const meta: Meta = {
  title: "Foundations/Icon",
};

export default meta;

export const Gallery: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-5)", alignItems: "center", flexWrap: "wrap", color: "var(--color-fg-primary)" }}>
      <SearchIcon size="md" />
      <PlusIcon size="md" />
      <ArrowRightIcon size="md" />
      <ChevronLeftIcon size="md" />
      <ChevronRightIcon size="md" />
      <CheckCircle2Icon size="md" />
      <InfoIcon size="md" />
      <AlertCircleIcon size="md" />
      <BriefcaseBusinessIcon size="md" />
      <XIcon size="md" />
    </div>
  ),
};

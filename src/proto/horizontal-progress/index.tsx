import { useState } from "react";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import { MilestoneNode } from "@/components/shared/Milestone";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { ArrowRightIcon, CheckIcon, XIcon } from "@/components/shared/Icon";
import s from "./progressVariants.module.css";

function MockContext({ step }: { step: 1 | 2 }) {
  return (
    <div className={s.mockContext}>
      <div className={s.mockLeft}>
        <span className={s.avatar}>SJ</span>
        <div className={s.mockText}>
          <span className={s.mockTitle}>
            {step === 1
              ? "Saurabh Joshi"
              : "Staff Software Engineer, Payments Reliability"}
          </span>
          <span className={s.mockSub}>
            {step === 1
              ? "₹ 58 LPA · 8 yrs · 30 days notice · Bengaluru"
              : "Stripe · ₹ 60–80 L · 9+ yrs · Remote"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function HorizontalProgressPrototype() {
  const [step, setStep] = useState<"1" | "2">("1");
  const activeStep = step === "1" ? 1 : 2;

  return (
    <div className={s.page}>
      <div className={s.topBar}>
        <div className={s.topBarText}>
          <h1 className={s.pageTitle}>Horizontal Progress Section — 5 Designs</h1>
          <p className={s.pageSubtitle}>
            Toggle Step 1 / Step 2 to see each progress bar transition (?proto=progress-bar)
          </p>
        </div>

        <div className={s.controls}>
          <SegmentedControl
            size="sm"
            ariaLabel="Preview step state"
            value={step}
            onChange={setStep}
            options={[
              { value: "1", label: "Step 1 · Add another role" },
              { value: "2", label: "Step 2 · Confirm & submit" },
            ]}
          />
        </div>
      </div>

      <div className={s.grid}>
        {/* 1. Segmented Progress Bars */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>1. Segmented Progress Bars (Recommended)</span>
            <span className={s.variantNote}>
              Equal-width 4px bars with crisp step labels below; zero circle/line clutter.
            </span>
          </div>
          <div className={s.panelFrame}>
            <div className={s.v1Wrap}>
              <div className={s.v1Segments}>
                <button
                  type="button"
                  className={s.v1SegBtn}
                  onClick={() => setStep("1")}
                  disabled={activeStep === 1}
                >
                  <div className={`${s.v1Track} ${s.v1TrackFilled}`} />
                  <span
                    className={`${s.v1LabelRow} ${
                      activeStep === 1 ? s.v1LabelActive : s.v1LabelDone
                    }`}
                  >
                    {activeStep === 2 && <CheckIcon size={12} strokeWidth={2.5} />}
                    <span>1. Add another role</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={s.v1SegBtn}
                  onClick={() => setStep("2")}
                  disabled={activeStep === 2}
                >
                  <div
                    className={`${s.v1Track} ${
                      activeStep === 2 ? s.v1TrackFilled : ""
                    }`}
                  />
                  <span
                    className={`${s.v1LabelRow} ${
                      activeStep === 2 ? s.v1LabelActive : ""
                    }`}
                  >
                    <span>2. Confirm &amp; submit</span>
                  </span>
                </button>
              </div>
              <IconButton icon={<XIcon size="md" />} size="md" ariaLabel="Close" />
            </div>
            <MockContext step={activeStep} />
          </div>
        </div>

        {/* 2. Flush Top Progress Line + Step 1 of 2 Header */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>2. Flush Top Progress Line + "Step X of 2"</span>
            <span className={s.variantNote}>
              Minimal vertical height; edge-to-edge 3px bar animates from 50% to 100%.
            </span>
          </div>
          <div className={s.panelFrame}>
            <div className={s.v2Root}>
              <div className={s.v2Track}>
                <div
                  className={s.v2Fill}
                  style={{ width: activeStep === 1 ? "50%" : "100%" }}
                />
              </div>
              <div className={s.v2Row}>
                <div className={s.v2Left}>
                  <span className={s.v2StepBadge}>Step {activeStep} of 2</span>
                  <span className={s.v2Dot}>·</span>
                  <span className={s.v2Title}>
                    {activeStep === 1 ? "Add another role" : "Confirm & submit"}
                  </span>
                </div>
                <div className={s.v2Right}>
                  {activeStep === 2 && (
                    <LinkButton
                      variant="neutral"
                      size="sm"
                      underline="hover"
                      onClick={() => setStep("1")}
                    >
                      Change role
                    </LinkButton>
                  )}
                  <IconButton icon={<XIcon size="md" />} size="md" ariaLabel="Close" />
                </div>
              </div>
            </div>
            <MockContext step={activeStep} />
          </div>
        </div>

        {/* 3. Tab-Style Stepper */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>3. Tab-Style Stepper</span>
            <span className={s.variantNote}>
              Matches existing Tab underline chrome; Step 1 is directly clickable from Step 2.
            </span>
          </div>
          <div className={s.panelFrame}>
            <div className={s.v3Bar}>
              <div className={s.v3Tabs}>
                <button
                  type="button"
                  className={`${s.v3Tab} ${
                    activeStep === 1 ? s.v3TabActive : s.v3TabDone
                  }`}
                  onClick={() => setStep("1")}
                >
                  {activeStep === 2 && <CheckIcon size={14} strokeWidth={2.2} />}
                  <span>1. Add another role</span>
                </button>
                <button
                  type="button"
                  className={`${s.v3Tab} ${activeStep === 2 ? s.v3TabActive : ""}`}
                  onClick={() => setStep("2")}
                >
                  <span>2. Confirm &amp; submit</span>
                </button>
              </div>
              <div className={s.v3CloseWrap}>
                <IconButton icon={<XIcon size="md" />} size="md" ariaLabel="Close" />
              </div>
            </div>
            <MockContext step={activeStep} />
          </div>
        </div>

        {/* 4. Node-Over-Label Track */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>4. Node-Over-Label Track</span>
            <span className={s.variantNote}>
              Reuses MilestoneNode with the connector rail cleanly between nodes, labels beneath.
            </span>
          </div>
          <div className={s.panelFrame}>
            <div className={s.v4Bar}>
              <div className={s.v4TrackWrap}>
                <div className={s.v4NodesRow}>
                  <MilestoneNode
                    variant={activeStep === 1 ? "current" : "completed"}
                    ariaLabel="Step 1"
                  />
                  <div
                    className={`${s.v4Rail} ${
                      activeStep === 2 ? s.v4RailDone : ""
                    }`}
                  />
                  <MilestoneNode
                    variant={activeStep === 2 ? "current" : "upcoming"}
                    ariaLabel="Step 2"
                  />
                </div>
                <div className={s.v4LabelsRow}>
                  <span
                    className={`${s.v4Label} ${
                      activeStep === 1 ? s.v4LabelActive : ""
                    }`}
                  >
                    Add another role
                  </span>
                  <span
                    className={`${s.v4Label} ${
                      activeStep === 2 ? s.v4LabelActive : ""
                    }`}
                  >
                    Confirm &amp; submit
                  </span>
                </div>
              </div>
              <IconButton icon={<XIcon size="md" />} size="md" ariaLabel="Close" />
            </div>
            <MockContext step={activeStep} />
          </div>
        </div>

        {/* 5. Soft Pill Stepper */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>5. Soft Pill Stepper</span>
            <span className={s.variantNote}>
              Draws attention to the active step with a subtle brand pill; no stretching line.
            </span>
          </div>
          <div className={s.panelFrame}>
            <div className={s.v5Bar}>
              <div className={s.v5Pills}>
                <button
                  type="button"
                  className={`${s.v5Pill} ${
                    activeStep === 1 ? s.v5PillActive : s.v5PillDone
                  }`}
                  onClick={() => setStep("1")}
                >
                  {activeStep === 2 && <CheckIcon size={12} strokeWidth={2.5} />}
                  <span>1. Add another role</span>
                </button>
                <ArrowRightIcon size="xs" className={s.v5Chevron} />
                <button
                  type="button"
                  className={`${s.v5Pill} ${activeStep === 2 ? s.v5PillActive : ""}`}
                  onClick={() => setStep("2")}
                >
                  <span>2. Confirm &amp; submit</span>
                </button>
              </div>
              <IconButton icon={<XIcon size="md" />} size="md" ariaLabel="Close" />
            </div>
            <MockContext step={activeStep} />
          </div>
        </div>
      </div>
    </div>
  );
}

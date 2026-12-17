import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { toast } from "@/components/shared/Toast";
import { Picker } from "@/proto/hiring-progress/Picker";
import s from "./EmployerPlan.module.css";

interface PlanSampleData {
  planName: string;
  status: "active" | "expired";
  endDate: string;
  creditsLeft: number;
  totalCredits: number;
  activeRoles: number;
  maxActiveRoles: number;
  priorityUsed: number;
  priorityTotal: number;
  daysRemaining: number;
}

const SAMPLE_PLAN: PlanSampleData = {
  planName: "Growth",
  status: "active",
  endDate: "29 Mar 2027",
  creditsLeft: 24,
  totalCredits: 30,
  activeRoles: 3,
  maxActiveRoles: 8,
  priorityUsed: 1,
  priorityTotal: 3,
  daysRemaining: 104,
};

function handleManagePlan() {
  toast.info("Plan renewal & upgrades", {
    description:
      "Contact your SuperHire account manager to adjust credits or priority slots.",
  });
}

function Variant1DarkHero({ data }: { data: PlanSampleData }) {
  return (
    <section className={s.v1Card} aria-label="Subscription plan">
      <div className={s.v1Header}>
        <div className={s.v1TitleGroup}>
          <span className={s.v1Overline}>Current plan</span>
          <div className={s.v1TitleRow}>
            <h2 className={`${s.v1PlanName} text-style-heading-3`}>
              {data.planName}
            </h2>
            <Badge variant="success" size="md">
              Active
            </Badge>
            <span className={`${s.v1Meta} text-style-caption`}>
              Ends {data.endDate}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={s.v1ManageBtn}
          onClick={handleManagePlan}
        >
          Manage plan
        </button>
      </div>

      <div className={s.v1Quotas}>
        <div className={s.v1QuotaCell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Interview credits
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.creditsLeft}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.totalCredits} remaining
            </span>
          </div>
        </div>

        <div className={s.v1QuotaCell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Active roles
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.activeRoles}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.maxActiveRoles} used
            </span>
          </div>
        </div>

        <div className={s.v1QuotaCell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Priority slots
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.priorityUsed}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.priorityTotal} used
            </span>
          </div>
        </div>

        <div className={s.v1QuotaCell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Days remaining
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.daysRemaining}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>days left</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Variant2SplitBanner({ data }: { data: PlanSampleData }) {
  return (
    <section className={s.v2Card} aria-label="Subscription plan">
      <div className={s.v2Left}>
        <div className={s.v2LeftTop}>
          <span className={`${s.v2Overline} text-style-overline`}>
            Current plan
          </span>
          <div className={s.v2TitleRow}>
            <h2 className={`${s.v2PlanName} text-style-heading-3`}>
              {data.planName}
            </h2>
            <Badge variant="success" size="md">
              Active
            </Badge>
          </div>
          <p className={`${s.v2Meta} text-style-caption`}>
            Renews / ends {data.endDate}
          </p>
        </div>

        <div>
          <Button variant="secondary" size="sm" onClick={handleManagePlan}>
            Manage plan
          </Button>
        </div>
      </div>

      <div className={s.v2Grid}>
        <div className={s.v2Cell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Interview credits
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.creditsLeft}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.totalCredits} remaining
            </span>
          </div>
        </div>

        <div className={s.v2Cell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Active roles
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.activeRoles}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.maxActiveRoles} used
            </span>
          </div>
        </div>

        <div className={s.v2Cell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Priority slots
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.priorityUsed}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.priorityTotal} used
            </span>
          </div>
        </div>

        <div className={s.v2Cell}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Days remaining
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.daysRemaining}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>days left</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Variant3TintedTiles({ data }: { data: PlanSampleData }) {
  return (
    <section className={s.v3Card} aria-label="Subscription plan">
      <div className={s.v3Header}>
        <div className={s.v3TitleRow}>
          <span className={`${s.v3Overline} text-style-overline`}>
            Current plan
          </span>
          <h2 className={`${s.v3PlanName} text-style-heading-3`}>
            {data.planName}
          </h2>
          <Badge variant="success" size="md">
            Active
          </Badge>
          <span className={`${s.v3Meta} text-style-caption`}>
            Ends {data.endDate}
          </span>
        </div>

        <Button variant="secondary" size="sm" onClick={handleManagePlan}>
          Manage plan
        </Button>
      </div>

      <div className={s.v3Tiles}>
        <div className={s.v3Tile}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Interview credits
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.creditsLeft}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.totalCredits} remaining
            </span>
          </div>
        </div>

        <div className={s.v3Tile}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Active roles
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.activeRoles}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.maxActiveRoles} used
            </span>
          </div>
        </div>

        <div className={s.v3Tile}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Priority slots
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.priorityUsed}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>
              / {data.priorityTotal} used
            </span>
          </div>
        </div>

        <div className={s.v3Tile}>
          <span className={`${s.quotaLabel} text-style-overline`}>
            Days remaining
          </span>
          <div className={s.quotaFigure}>
            <span className={`${s.quotaPrimary} text-style-heading-2`}>
              {data.daysRemaining}
            </span>
            <span className={`${s.quotaUnit} text-style-body-2`}>days left</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const PLAN_VARIANTS = [
  {
    name: "Dark Hero Banner",
    axis: "Deep Indigo Header + Crisp White Quota Strip",
    Comp: Variant1DarkHero,
  },
  {
    name: "Brand Split Banner",
    axis: "Left Plan Identity Panel + Right 2×2 Quota Grid",
    Comp: Variant2SplitBanner,
  },
  {
    name: "Tinted Brand Strip",
    axis: "Soft Brand Container + Top Accent + Inset White Tiles",
    Comp: Variant3TintedTiles,
  },
];

function getInitialVariant() {
  if (typeof window === "undefined") return 0;
  const p = new URLSearchParams(window.location.search).get("v");
  const val = p ? parseInt(p, 10) : 1;
  return val >= 1 && val <= PLAN_VARIANTS.length ? val - 1 : 0;
}

export default function EmployerPlanPrototype() {
  const [currentIdx, setCurrentIdx] = useState(getInitialVariant);

  const setVariant = useCallback((index: number) => {
    setCurrentIdx(index);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("v", String(index + 1));
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  useEffect(() => {
    const onPop = () => setCurrentIdx(getInitialVariant());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const Active = PLAN_VARIANTS[currentIdx];

  return (
    <main className={s.harnessPage}>
      <div className={s.harnessWrap}>
        <div className={s.harnessMeta}>
          <h1 className={`${s.harnessTitle} text-style-heading-4`}>
            Employer Plan Component — /emil-prototype
          </h1>
          <p className={`${s.harnessAxis} text-style-caption`}>
            {Active.name} · {Active.axis}
          </p>
        </div>

        <Active.Comp data={SAMPLE_PLAN} />
      </div>

      <Picker
        variants={PLAN_VARIANTS}
        current={currentIdx}
        onChange={setVariant}
      />
    </main>
  );
}

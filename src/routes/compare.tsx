import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { EnergyCharts } from "@/components/energy-charts";
import { MODULE_BY_ID } from "@/lib/curriculum";
import "./compare.css";

export const Route = createFileRoute("/compare")({
  head: () => ({ meta: [{ title: "Compare energy sources · Nucleus" }] }),
  component: ComparePage,
});

function ComparePage() {
  const lesson = MODULE_BY_ID.context;

  return (
    <main id="content" className="wrap page">
      <div className="energy-heading">
        <div>
          <p className="eyebrow">Data explorer</p>
          <h1 className="page-title">Compare energy sources</h1>
        </div>
        <Link className="btn" to="/learn/$moduleId" params={{ moduleId: lesson.id }}>
          <BookOpen size={17} aria-hidden />
          {lesson.title}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>

      <EnergyCharts />

      <section className="metric-notes" aria-labelledby="metric-notes">
        <h2 id="metric-notes">How to read the figures</h2>
        <div>
          <div>
            <h3>Lifecycle emissions</h3>
            <p>
              Grams of CO₂ equivalent per kilowatt-hour, including construction, fuel production,
              operation and decommissioning. The figures are medians.
            </p>
            <a href="https://www.ipcc.ch/report/ar5/wg3/">
              IPCC, Working Group III <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
          <div>
            <h3>Capacity factor</h3>
            <p>
              Actual output as a percentage of what a plant could produce running at full power
              around the clock. These typical fleet values vary by location and year.
            </p>
          </div>
          <div>
            <h3>Deaths per TWh</h3>
            <p>
              Estimated deaths from accidents and air pollution per terawatt-hour of electricity. A
              terawatt-hour equals one billion kilowatt-hours.
            </p>
            <a href="https://ourworldindata.org/safest-sources-of-energy">
              Our World in Data <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </div>
        <p>Costs, construction times and policy choices fall outside these measures.</p>
      </section>
    </main>
  );
}

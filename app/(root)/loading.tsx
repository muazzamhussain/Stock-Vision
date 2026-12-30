import { ChartSkeleton } from "@/components/skeletons/ChartSkeleton";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen home-wrapper">
      <section className="grid w-full gap-8 home-section">
        <div className="md:col-span-1 xl:col-span-1">
          <ChartSkeleton height={600} showTitle />
        </div>
        <div className="md:col-span-1 xl:col-span-2">
          <ChartSkeleton height={600} showTitle />
        </div>
      </section>
      <section className="grid w-full gap-8 home-section">
        <div className="md:col-span-1 xl:col-span-1">
          <ChartSkeleton height={600} />
        </div>
        <div className="md:col-span-1 xl:col-span-2">
          <ChartSkeleton height={600} />
        </div>
      </section>
    </div>
  );
}

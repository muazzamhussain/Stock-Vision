import Link from "next/link";
import Image from "next/image";
import { getSessionCached } from "@/lib/auth-cache";
import { redirect } from "next/navigation";

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const session = await getSessionCached();

  if (session?.user) redirect("/");

  return (
    <main className="flex min-h-screen flex-col justify-between bg-background relative lg:flex-row lg:h-screen lg:overflow-hidden">
      {/* Left / Main Form Section */}
      <section className="w-full px-5 sm:px-8 py-6 lg:w-[45%] lg:h-screen lg:px-16 lg:py-0 flex flex-col lg:overflow-y-auto scrollbar-hide-default">
        <div className="mx-auto w-full max-w-md lg:max-w-none flex flex-col flex-1">
          <Link
            href="/"
            className="mb-6 lg:mb-12 pt-1 lg:pt-8 inline-flex items-center justify-center lg:justify-start"
          >
            <Image
              src="/assets/icons/logo.svg"
              alt="Stock Vision logo"
              width={200}
              height={60}
              priority
              className="h-11 sm:h-12 lg:h-14 w-auto cursor-pointer"
            />
          </Link>

          <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-sm lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none pb-6 lg:pb-8 flex-1">
            {children}
          </div>
        </div>
      </section>

      {/* Right / Testimonial & Preview Section */}
      <section className="w-full bg-card border-t border-border px-5 sm:px-8 py-6 lg:w-[55%] lg:h-screen lg:border-t-0 lg:border-l lg:py-12 lg:px-18 flex flex-col justify-start">
        <div className="mx-auto w-full max-w-md lg:max-w-none z-10 relative lg:mt-4 lg:mb-16">
          <div className="rounded-xl border border-border bg-muted/40 p-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <blockquote className="text-sm sm:text-base lg:text-xl font-medium text-foreground mb-3 lg:mb-8 leading-relaxed">
              &ldquo;Stock Vision turned my watchlist into a winning list. The
              alerts are spot-on, and I feel more confident making moves in the
              market.&rdquo;
            </blockquote>
            <div className="flex items-center justify-between gap-4">
              <div>
                <cite className="text-sm lg:text-lg font-bold text-foreground not-italic">
                  - Ethan R.
                </cite>
                <p className="text-xs lg:text-sm text-muted-foreground">
                  Retail Investor
                </p>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Image
                    src="/assets/icons/star.svg"
                    alt="Star"
                    key={star}
                    width={20}
                    height={20}
                    className="w-4 h-4 lg:w-5 lg:h-5"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:block flex-1 relative">
          <Image
            src="/assets/images/dashboard.png"
            alt="Dashboard Preview"
            width={1440}
            height={1150}
            sizes="55vw"
            quality={85}
            priority
            className="auth-dashboard-preview absolute top-0"
          />
        </div>
      </section>
    </main>
  );
};

export default Layout;

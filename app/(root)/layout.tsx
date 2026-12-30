import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSessionCached } from "@/lib/auth-cache";
import { redirect } from "next/navigation";

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const session = await getSessionCached();

  if (!session?.user) redirect("/sign-in");

  const user = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header user={user} />

      <div className="container py-10 flex-1">{children}</div>

      <Footer />
    </main>
  );
};
export default Layout;

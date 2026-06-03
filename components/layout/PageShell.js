import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PageShell({
  user,
  activePage,
  children,
  showFooter = true,
  className = "space-y-8",
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar user={user} activePage={activePage} />
      <main className={`flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-8 ${className}`}>
        {children}
      </main>
      {showFooter && <Footer />}
    </div>
  );
}

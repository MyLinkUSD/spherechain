import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  Search,
  Globe,
  Activity,
  Server,
  ArrowRightLeft,
  ExternalLink,
} from "lucide-react";

export function Layout() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const navItems = [
    { path: "/", label: "Dashboard", icon: Activity },
    { path: "/transactions", label: "Spheres", icon: ArrowRightLeft },
    { path: "/nodes", label: "Nodes", icon: Server },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 shrink-0">
              <div className="relative h-9 w-9">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-500 to-red-700 animate-sphere" />
                <div className="absolute inset-[3px] rounded-full bg-background" />
                <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-red-500/40 to-red-700/40" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold tracking-tight">
                  SphereChain
                  <span className="text-muted-foreground font-normal ml-1.5">Explorer</span>
                </h1>
              </div>
            </Link>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by sphere hash, wallet address..."
                  className="w-full h-10 rounded-xl bg-card border border-border pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                />
              </div>
            </form>

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* External link to main site */}
            <a
              href="https://spherechain.space"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Globe className="h-3.5 w-3.5" />
              spherechain.space
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden border-t border-border">
          <div className="mx-auto max-w-7xl px-4 flex gap-1 py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse-glow" style={{ color: "#22c55e" }} />
            OrbiSphere SphereChain — Operational
          </div>
          <div className="flex items-center gap-4">
            <a href="https://spherechain.space" className="hover:text-foreground transition-colors">Home</a>
            <a href="https://wallet.spherechain.space" className="hover:text-foreground transition-colors">Wallet</a>
            <a href="https://wallet.spherechain.space/api-docs" className="hover:text-foreground transition-colors">API Docs</a>
            <a href="https://singularity.spherechain.space" className="hover:text-foreground transition-colors">The Singularity</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

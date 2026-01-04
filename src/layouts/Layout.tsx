import React from "react";
import { ChefHat, LogOut, User } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import BottomNavigation from "../components/BottomNavigation";
import LanguageSwitcher from "../components/LanguageSwitcher";
import ThemeToggle from "../components/ThemeToggle";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
  session: Session | null;
}

/**
 * Hlavní layout aplikace.
 * Obsahuje navigaci, patičku a logiku pro odhlášení.
 */
const Layout: React.FC<LayoutProps> = ({ children, session }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const navClass = (path: string) =>
    `cursor-pointer px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
      currentPath === path
        ? "bg-primary/10 text-primary"
        : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-base-100 font-sans text-neutral selection:bg-secondary/30">
      {/* Navbar (Desktop only mostly) */}
      <header className="navbar bg-base-100/80 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8 border-b border-base-200 justify-between">
        <div className="flex-1">
          <a
            className="btn btn-ghost text-xl md:text-2xl flex items-center gap-2 hover:bg-transparent px-0 text-primary font-display font-bold"
            onClick={() => navigate("/")}
          >
            <ChefHat className="w-8 h-8" />
            <span className="tracking-tight">PantryChef</span>
          </a>
        </div>
        <div className="flex-none flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
          {session ? (
            <>
              {/* Desktop Navigation */}
              <div className="hidden md:flex mr-6 ml-4">
                <ul className="flex items-center gap-2">
                  <li>
                    <a
                      onClick={() => navigate("/pantry")}
                      className={navClass("/pantry")}
                    >
                      {t("nav.pantry")}
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={() => navigate("/recipes")}
                      className={navClass("/recipes")}
                    >
                      {t("nav.recipes")}
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={() => navigate("/saved")}
                      className={navClass("/saved")}
                    >
                      {t("nav.cookbook")}
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={() => navigate("/inspiration")}
                      className={navClass("/inspiration")}
                    >
                      {t("nav.inspiration")}
                    </a>
                  </li>
                </ul>
              </div>

              {/* User Profile */}
              <div className="dropdown dropdown-end">
                <label
                  tabIndex={0}
                  className="btn btn-ghost btn-circle border border-base-200 ring-2 ring-transparent hover:ring-primary/20 transition-all p-0"
                >
                  <div className="w-full h-full rounded-full flex items-center justify-center bg-base-300">
                    <User className="w-5 h-5 text-base-content/60" />
                  </div>
                </label>
                <ul
                  tabIndex={0}
                  className="mt-3 z-[1] p-2 shadow-xl menu menu-sm dropdown-content bg-base-100 rounded-box w-52 border border-base-200 animate-in fade-in slide-in-from-top-2"
                >
                  <li className="menu-title px-4 py-2 opacity-60 truncate font-sans text-base-content">
                    {session.user.email}
                  </li>
                  <div className="divider my-0 opacity-50"></div>
                                    <li>
                                      <a
                                        onClick={() => navigate("/profile")}
                                        className="text-base-content"
                                      >
                                        <User className="w-4 h-4" /> {t("nav.profile") || "Můj Profil"}
                                      </a>
                                    </li>
                                    <li>
                                      <a onClick={() => navigate("/")} className="text-base-content">
                                        <ChefHat className="w-4 h-4" /> {t("nav.dashboard")}
                                      </a>
                                    </li>
                  <li>
                    <button
                      onClick={handleSignOut}
                      className="text-error hover:bg-error/10"
                    >
                      <LogOut className="w-4 h-4" /> {t("nav.logout")}
                    </button>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <div className="text-sm font-medium text-base-content/60 px-4 bg-base-300/50 py-2 rounded-full border border-base-300">
              Beta v0.9
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 md:px-8 py-6 md:py-8 mb-16 md:mb-0 text-base-content">
        {children}
      </main>

      {/* Footer */}
      <footer className="footer footer-center p-10 bg-base-200 text-base-content/80 border-t border-base-300">
        <aside>
          <div className="flex items-center gap-2 mb-4">
            <ChefHat className="w-6 h-6 text-primary" />
            <span className="text-xl font-display font-bold text-primary">
              PantryChef
            </span>
          </div>
          <p className="max-w-md mb-4 opacity-70">
            Váš inteligentní pomocník v kuchyni, který vám pomůže vykouzlit
            skvělá jídla z toho, co už máte doma.
          </p>
          <p className="font-bold">
            Vyrobil{" "}
            <a
              href="https://site-generative.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="link link-hover text-secondary"
            >
              Dominik Vinš
            </a>
          </p>
          <p className="opacity-50 text-xs mt-4">
            © {new Date().getFullYear()} PantryChef • Všechna práva vyhrazena
          </p>
        </aside>
      </footer>

      {/* Mobile Bottom Navigation */}
      {session && <BottomNavigation />}
    </div>
  );
};

export default Layout;

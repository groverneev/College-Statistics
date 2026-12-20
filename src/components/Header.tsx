"use client";

import Link from "@/components/HoverLink";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import HeaderSearch from "@/components/HeaderSearch";
import { useSavedSchools } from "@/components/SavedSchoolsContext";
import { useSession } from "@/components/SessionProvider";
import { signOut } from "@/lib/auth-actions";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { data: session, isPending } = useSession();
  const { promptSignIn } = useSavedSchools();
  const signedIn = !!session;
  const displayName = session?.user?.name || session?.user?.email;
  const openSignIn = () =>
    promptSignIn({
      title: "Sign in to College Statistics",
      description: "Save schools to your list and keep notes on each one.",
    });
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    if (!userMenuOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "/schools", label: "Browse" },
    { href: "/compare", label: "Compare" },
    { href: "/my-schools", label: "My Schools" },
    { href: "/trends", label: "Trends" },
    { href: "/uc", label: "UC Explorer" },
    { href: "/csu", label: "CSU Explorer" },
  ];

  const desktopLinkClass = isHome
    ? "header-dark-link font-medium text-base"
    : "text-gray-600 hover:text-gray-900 font-medium transition-colors text-base";

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          onTouchMove={() => setMobileMenuOpen(false)}
          onWheel={() => setMobileMenuOpen(false)}
        />
      )}
      <header
        className={`fixed top-0 left-0 right-0 z-50 ${isHome ? "header-dark" : "bg-white shadow-sm"}`}
        style={
          isHome
            ? {
                borderBottom: `1px solid rgba(0, 0, 0, ${scrolled ? 0.08 : 0})`,
                transition: "border-color 0.2s ease",
              }
            : undefined
        }
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="relative flex items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <span
                className={`text-xl font-bold ${isHome ? "header-dark-logo" : "text-gray-800"}`}
              >
                College Statistics
              </span>
            </Link>

            <div className="ml-auto flex items-center gap-2 lg:gap-6">
              <nav className="hidden lg:flex items-center space-x-6">
                {navLinks.map((link) => {
                  const className = desktopLinkClass;
                  if (link.href === "/my-schools" && !signedIn) {
                    return (
                      <button
                        type="button"
                        key={link.href}
                        onClick={() => promptSignIn()}
                        className={className}
                      >
                        {link.label}
                      </button>
                    );
                  }
                  return (
                    <Link key={link.href} href={link.href} className={className}>
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              <HeaderSearch />
              <div className="hidden lg:flex items-center">
                {session ? (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      type="button"
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center space-x-2 rounded-full focus:outline-none"
                    >
                      {session.user?.image ? (
                        <Image
                          src={session.user.image}
                          alt={displayName ?? "User"}
                          width={32}
                          height={32}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-medium">
                          {displayName?.[0]?.toUpperCase() ?? "U"}
                        </div>
                      )}
                    </button>
                    {userMenuOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {displayName}
                          </p>
                          {session.user?.name && (
                            <p className="text-xs text-gray-500 truncate">{session.user.email}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => signOut()}
                          className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        >
                          Sign out
                        </button>
                      </div>
                    )}
                  </div>
                ) : isPending ? (
                  <div className="w-8 h-8" />
                ) : (
                  <button
                    type="button"
                    onClick={openSignIn}
                    className="flex items-center space-x-2 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    <span>Sign in</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                className={`lg:hidden min-h-11 min-w-11 p-2 rounded-md ${
                  isHome
                    ? "header-dark-link"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                {mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div
              id="mobile-navigation"
              className={`lg:hidden border-t py-4 ${
                isHome ? "header-dark-border" : "border-gray-100 bg-white"
              }`}
              style={isHome ? { backgroundColor: "#f7f8fa" } : undefined}
            >
              <nav className="flex flex-col space-y-4">
                {navLinks.map((link) => {
                  const className = isHome
                    ? "header-dark-link font-medium px-2 py-2.5 min-h-11 text-left"
                    : "text-gray-600 hover:text-gray-900 font-medium px-2 py-2.5 min-h-11 text-left";
                  if (link.href === "/my-schools" && !signedIn) {
                    return (
                      <button
                        type="button"
                        key={link.href}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          promptSignIn();
                        }}
                        className={className}
                      >
                        {link.label}
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={className}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <div
                  className={`border-t pt-4 px-2 ${
                    isHome ? "header-dark-border" : "border-gray-100"
                  }`}
                >
                  {session ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            isHome ? "header-dark-logo" : "text-gray-800"
                          }`}
                        >
                          {displayName}
                        </p>
                        {session.user?.name && (
                          <p className="text-xs" style={isHome ? { color: "#8a8f98" } : undefined}>
                            {session.user.email}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => signOut()}
                        className={`min-h-11 text-sm font-medium ${
                          isHome ? "header-dark-link" : "text-gray-600 hover:text-gray-900"
                        }`}
                      >
                        Sign out
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openSignIn();
                      }}
                      className={`flex min-h-11 items-center space-x-2 font-medium ${
                        isHome ? "header-dark-link" : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      <span>Sign in</span>
                    </button>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  );
}

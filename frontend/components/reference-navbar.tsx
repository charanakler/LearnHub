"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AUTH_CHANGED_EVENT,
  api,
  getStoredUser,
  signOut,
  type User,
} from "../lib/api";
import DemoVideoModal from "./demo-video-modal";

const links = [
  ["Home", "/"],
  ["Courses", "/courses"],
  ["About", "/#about"],
  ["Instructors", "/instructors"],
  ["Reviews", "/reviews"],
  ["FAQ", "/faq"],
];

export default function ReferenceNavbar() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [enrolledCount, setEnrolledCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    syncUser();
    window.addEventListener(AUTH_CHANGED_EVENT, syncUser);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncUser);
  }, []);

  useEffect(() => {
    if (!user || user.role !== "STUDENT") {
      setEnrolledCount(0);
      return;
    }
    api<unknown[]>("/me/courses")
      .then((courses) => setEnrolledCount(courses.length))
      .catch(() => setEnrolledCount(0));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const trigger = document.querySelector(".profile-trigger");
    trigger?.setAttribute(
      "data-initials",
      `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase(),
    );
  }, [user]);

  const logout = () => {
    signOut();
    setOpen(false);
    router.replace("/");
    router.refresh();
  };

  const closeProfile = () => setProfileOpen(false);

  const toggleTheme = () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("learnhub-theme", nextTheme);
  };

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("learnhub-theme");
    document.documentElement.dataset.theme =
      savedTheme === "dark" ? "dark" : "light";
  }, []);

  return (
    <>
      <header className="site-header reference-navbar">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <span className="brand-mark">L</span>
          <span>
            learn<span className="brand-accent">hub</span>
          </span>
        </Link>

        <nav
          className="nav-links reference-nav-links"
          aria-label="Main navigation"
        >
          {links.map(([label, href]) => (
            <Link key={label} href={href}>
              {label}
            </Link>
          ))}
          {(user?.role === "INSTRUCTOR" || user?.role === "ADMIN") && (
            <Link href="/teach/manage">Teach</Link>
          )}
          {user?.role === "ADMIN" && <Link href="/admin">Admin</Link>}
        </nav>

        <div className="reference-navbar-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            title="Toggle light and dark mode"
          >
            <span className="theme-moon" aria-hidden="true">☾</span>
            <span className="theme-sun" aria-hidden="true">☀</span>
          </button>
          <form className="nav-search" action="/courses">
            <span aria-hidden="true">⌕</span>
            <input
              name="search"
              placeholder="Search courses..."
              aria-label="Search courses"
            />
          </form>
          {user && (
            <button
              className="button button-ghost reference-logout"
              onClick={logout}
            >
              Logout
            </button>
          )}
          {user ? (
            <div className="profile-menu">
              <button
                className="user-name reference-user-name profile-trigger"
                onClick={() => setProfileOpen((value) => !value)}
                aria-expanded={profileOpen}
              >
                {user.firstName} {user.lastName}
                <span className="profile-chevron">⌄</span>
              </button>
              {profileOpen && (
                <div className="profile-popover">
                  <strong>
                    {user.firstName} {user.lastName}
                  </strong>
                  <span>{user.email}</span>
                  <small>
                    {user.role === "STUDENT"
                      ? `${enrolledCount} course${enrolledCount === 1 ? "" : "s"} registered`
                      : user.role}
                  </small>
                  <Link href={user.role === "INSTRUCTOR" ? "/teach/manage" : user.role === "ADMIN" ? "/admin" : "/dashboard"} onClick={closeProfile}>
                    Open dashboard
                  </Link>
                  <button onClick={logout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="reference-login" href="/login">
                Login
              </Link>
              <Link
                className="button button-dark reference-register"
                href="/register"
              >
                Register
              </Link>
            </>
          )}
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label="Open navigation"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`mobile-drawer ${open ? "is-open" : ""}`}>
        <button
          className="mobile-drawer-overlay"
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
        <aside className="mobile-drawer-panel">
          <div className="mobile-drawer-top">
            <strong>LearnHub</strong>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          <nav>
            {links.map(([label, href]) => (
              <Link key={label} href={href} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
            {(user?.role === "INSTRUCTOR" || user?.role === "ADMIN") && (
              <Link href="/teach/manage" onClick={() => setOpen(false)}>
                Teach
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link href="/admin" onClick={() => setOpen(false)}>
                Admin
              </Link>
            )}
          </nav>
          {user ? (
            <div className="mobile-drawer-account">
              <span>
                {user.firstName} {user.lastName}
              </span>
              <button type="button" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="mobile-drawer-account">
              <Link href="/login" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link href="/register" onClick={() => setOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </aside>
      </div>
      <DemoVideoModal />
    </>
  );
}

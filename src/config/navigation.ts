export const navigationItems = [
  {
    href: "/discover",
    label: "Discover",
    icon: "compass",
  },
  {
    href: "/search",
    label: "Search",
    icon: "search",
  },
  {
    href: "/create",
    label: "Create",
    icon: "plus",
    protected: true,
  },
  {
    href: "/activity",
    label: "Activity",
    icon: "bell",
    protected: true,
  },
  {
    href: "/profile",
    label: "Profile",
    icon: "user",
    protected: true,
  },
] as const;

export const protectedRoutes = [
  "/profile",
  "/create",
  "/activity",
  "/collections",
  "/admin",
  "/business/create",
  "/business/dashboard",
  "/business/quotes",
  "/creator/become",
  "/creator/dashboard",
  "/quotes",
  "/quote",
] as const;

export const publicRoutes = [
  "/",
  "/login",
  "/register",
  "/discover",
  "/search",
  "/assistant",
  "/terms",
  "/privacy",
  "/community-guidelines",
] as const;

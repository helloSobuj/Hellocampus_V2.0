import { useSyncExternalStore } from "react";
import { plans } from "./demo";

export const views = {
  dashboard: ["Dashboard", "ড্যাশবোর্ড", "squares-four"],
  schools: ["All schools", "সব স্কুল", "buildings"],
  "schools/new": ["Add school", "স্কুল যোগ করুন", "plus"],
  "schools/map": ["District map", "জেলার মানচিত্র", "map-trifold"],
  "schools/active": ["Active schools", "সক্রিয় স্কুল", "check-circle"],
  "schools/suspended": ["Suspended schools", "স্থগিত স্কুল", "pause-circle"],
  subscriptions: ["Subscriptions", "সাবস্ক্রিপশন", "credit-card"],
  revenue: ["Revenue overview", "আয়ের সারসংক্ষেপ", "wallet"],
  "revenue/monthly": ["Monthly revenue", "মাসিক আয়", "calendar-blank"],
  plugins: ["Plugins", "প্লাগইন", "puzzle-piece"],
  users: ["Users & Access", "ব্যবহারকারী ও প্রবেশাধিকার", "users-three"],
  reports: ["Reports", "রিপোর্ট", "file-chart"],
  "support-tickets": ["Support tickets", "সাপোর্ট টিকিট", "headset"],
  activity: ["Activity log", "কার্যক্রমের লগ", "clock-counter-clockwise"],
  health: ["System health", "সিস্টেমের অবস্থা", "pulse"],
  integrations: ["Integrations", "ইন্টিগ্রেশন", "plugs-connected"],
  notifications: ["Notifications", "বিজ্ঞপ্তি", "bell"],
  profile: ["My profile", "আমার প্রোফাইল", "user-circle"],
} as const;

export type View = keyof typeof views;
export type PlanView = `subscriptions/${Lowercase<(typeof plans)[number]>}`;
export type Route = View | PlanView | `school/${number}`;
type Translate = (en: string, bn: string) => string;

export function planRoute(plan: (typeof plans)[number]): PlanView {
  return `subscriptions/${plan.toLowerCase() as Lowercase<typeof plan>}`;
}

export function routeLabel(route: Route, t: Translate) {
  const plan = plans.find((candidate) => route === planRoute(candidate));
  if (plan) return plan;
  if (route.startsWith("school/")) return t("School details", "স্কুলের বিস্তারিত");
  const [en, bn] = views[route as View];
  return t(en, bn);
}

function currentRoute(): Route {
  const value = location.hash.slice(1);
  if (value === "school-map") return "schools/map";
  if (value === "trend") return "revenue";
  return Object.hasOwn(views, value) ||
    plans.some((plan) => value === planRoute(plan)) ||
    /^school\/[1-9]\d*$/.test(value)
    ? (value as Route)
    : "dashboard";
}

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

export function usePlatformRoute() {
  return useSyncExternalStore(subscribe, currentRoute);
}

export function goTo(route: Route) {
  const hash = "#" + route;
  if (location.hash !== hash) location.hash = hash;
  else window.scrollTo(0, 0);
}

import { create } from "zustand";
import { Icon, useLocale } from "./ui";
import "./theme.css";

const initial = localStorage.getItem("hellocampus-theme") === "dark";
document.documentElement.dataset.theme = initial ? "dark" : "light";

export const useDark = create<{ dark: boolean; toggle: () => void }>((set) => ({
  dark: initial,
  toggle: () =>
    set(({ dark }) => {
      const theme = dark ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      localStorage.setItem("hellocampus-theme", theme);
      return { dark: !dark };
    }),
}));

export function ThemeToggle() {
  const { dark, toggle } = useDark();
  const { t } = useLocale();
  const label = dark
    ? t("Switch to day theme", "দিনের থিম চালু করুন")
    : t("Switch to night theme", "রাতের থিম চালু করুন");
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
}

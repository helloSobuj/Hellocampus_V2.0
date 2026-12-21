import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { create } from "zustand";
import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";

i18n.use(initReactI18next).init({
  lng: localStorage.getItem("lang") || "en",
  fallbackLng: "en",
  resources: { en: { translation: {} }, bn: { translation: {} } },
});
export function useLocale() {
  const { i18n } = useTranslation();
  const bn = i18n.language === "bn";
  return {
    bn,
    t: (english: string, bangla: string) => (bn ? bangla : english),
    num: (n: number) => n.toLocaleString(bn ? "bn-BD" : "en-IN"),
    change: (lang: string) => {
      localStorage.setItem("lang", lang);
      i18n.changeLanguage(lang);
    },
  };
}
export const useShell = create<{ collapsed: boolean; toggle: () => void }>(
  (set) => ({
    collapsed: false,
    toggle: () => set((s) => ({ collapsed: !s.collapsed })),
  }),
);
export function Icon({ name, bold = false }: { name: string; bold?: boolean }) {
  return (
    <i aria-hidden className={(bold ? "ph-bold" : "ph") + " ph-" + name} />
  );
}
export function Tile({
  name,
  tone = "green",
}: {
  name: string;
  tone?: string;
}) {
  return (
    <span className={"card-ic " + tone}>
      <Icon name={name} bold />
    </span>
  );
}
export function Heading({
  name,
  title,
  tone,
  children,
}: {
  name: string;
  title: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className="card-head">
      <Tile name={name} tone={tone} />
      <h2 className="card-title">{title}</h2>
      {children && <div className="sp">{children}</div>}
    </div>
  );
}
export function Menu({
  label,
  trigger,
  items,
  triggerClassName = "trigger",
}: {
  label: string;
  trigger: ReactNode;
  items: [string, string | (() => void)][];
  triggerClassName?: string;
}) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger className={triggerClassName} aria-label={label}>
        {trigger}
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          align="end"
          sideOffset={6}
          collisionPadding={10}
          className="popover"
          onCloseAutoFocus={(e) => {
            if (document.querySelector("[role=dialog]")) e.preventDefault();
          }}
        >
          {items.map(([text, action]) =>
            typeof action === "string" ? (
              <Dropdown.Item key={text} asChild>
                <a className="menu-link" href={action}>
                  {text}
                </a>
              </Dropdown.Item>
            ) : (
              <Dropdown.Item key={text} onSelect={action}>
                {text}
              </Dropdown.Item>
            ),
          )}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}
export function Modal({
  title,
  close,
  children,
  drawer = false,
  className,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  drawer?: boolean;
  className?: string;
}) {
  const { t } = useLocale();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className={[drawer ? "drawer" : "modal", className]
            .filter(Boolean)
            .join(" ")}
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close
              className="icon-btn"
              aria-label={t("Close", "বন্ধ করুন")}
            >
              <Icon name="x" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

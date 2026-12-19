import { createRoot } from "react-dom/client";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource/tiro-bangla/bengali.css";
import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/bold";
import "./school.css";
import { SchoolApp } from "./SchoolApp";

createRoot(document.getElementById("root")!).render(<SchoolApp />);

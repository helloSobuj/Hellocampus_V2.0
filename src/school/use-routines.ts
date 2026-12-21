import { useEffect, useState } from "react";
import { readRoutines, routineStorageKey } from "./routine-data";

export function useRoutines(school: string) {
  const [routines, setRoutines] = useState(() => readRoutines(school));
  useEffect(() => {
    const refresh = (event: Event) => {
      if (
        event instanceof StorageEvent &&
        event.key !== null &&
        event.key !== routineStorageKey(school)
      )
        return;
      setRoutines(readRoutines(school));
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [school]);
  return [routines, setRoutines] as const;
}

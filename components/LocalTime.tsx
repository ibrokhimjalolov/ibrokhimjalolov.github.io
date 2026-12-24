"use client";

import { useSyncExternalStore } from "react";

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tashkent" });

const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
};

export function LocalTime() {
  const time = useSyncExternalStore(
    subscribe,
    () => clock.format(new Date()),
    () => "",
  );
  return <>{time} in Tashkent</>;
}

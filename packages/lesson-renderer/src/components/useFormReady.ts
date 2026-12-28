"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
// Enable controls only after React attaches its event handlers.
export function useFormReady() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

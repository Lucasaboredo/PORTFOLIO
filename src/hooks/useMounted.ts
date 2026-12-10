import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** true solo en el cliente, después de hidratar (para portales y APIs del navegador). */
export const useMounted = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

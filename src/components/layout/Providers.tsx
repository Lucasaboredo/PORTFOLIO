"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { AudioProvider } from "@/components/audio/AudioProvider";
import { EggsProvider } from "@/components/eggs/EggsProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <AudioProvider>
          <EggsProvider>{children}</EggsProvider>
        </AudioProvider>
      </SmoothScroll>
    </MotionConfig>
  );
}

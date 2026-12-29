import type { Metadata } from "next";
import { GateConsole } from "@/components/gate/GateConsole";

export const metadata: Metadata = {
  title: "Gate check-in",
  description: "Staff-only door console for OFFGRID NATION entry checks.",
  robots: { index: false, follow: false },
};

export default function GatePage() {
  return <GateConsole />;
}

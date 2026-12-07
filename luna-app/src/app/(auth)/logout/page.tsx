import type { Metadata } from "next";
import { LogoutClient } from "./logout-client";

export const metadata: Metadata = {
  title: "Signed out — Luna",
  description: "You have been signed out of Luna.",
};

export default function LogoutPage() {
  return <LogoutClient />;
}

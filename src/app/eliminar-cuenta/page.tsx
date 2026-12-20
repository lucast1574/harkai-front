import type { Metadata } from "next";
import { appleNotice } from "@/lib/apple-login";
import {
  AccountDeletionSuccess,
  DeleteAccount,
} from "@/features/account/delete-account";
export const metadata: Metadata = {
  title: "Eliminar cuenta y datos",
  description: "Elimina tu cuenta de Harkai y sus datos desde el panel web.",
  alternates: { canonical: "https://panel.harkai.lat/eliminar-cuenta" },
  robots: { index: false, follow: true },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ apple?: string }>;
}): Promise<React.JSX.Element> {
  const { apple } = await searchParams;
  return apple === "deleted" ? (
    <AccountDeletionSuccess />
  ) : (
    <DeleteAccount initialError={appleNotice(apple)} />
  );
}

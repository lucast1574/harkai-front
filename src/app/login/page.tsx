import type { Metadata } from "next";
import { AuthForm } from "@/features/account/auth-form";
import { backend } from "@/lib/server/backend";
import { safeLoginTarget } from "@/lib/server/apple-flow";
import { appleNotice } from "@/lib/apple-login";
export const metadata: Metadata = {
  title: "Ingresa a Harkai",
  robots: { index: false, follow: true },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; apple?: string }>;
}): Promise<React.JSX.Element> {
  const { next, apple } = await searchParams;
  const target = safeLoginTarget(next);
  const meta = await backend("meta");
  const capabilities = meta.ok
    ? ((await meta.json()) as { capabilities?: { apple_auth?: boolean } })
        .capabilities
    : undefined;
  return (
    <section className="publication">
      <h1>Vuelve a la conversación.</h1>
      <p>
        Ingresa o crea tu cuenta gratis. Tus mensajes aparecen como vecino
        anónimo.
      </p>
      <AuthForm
        redirectTo={target}
        appleAvailable={capabilities?.apple_auth === true}
        initialError={appleNotice(apple)}
      />
    </section>
  );
}

export async function startApple(input: {
  next?: string;
  confirmation?: string;
}): Promise<void> {
  const response = await fetch("/api/session/apple/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("No se pudo abrir el acceso de Apple.");
  const { url } = (await response.json()) as { url: string };
  window.location.assign(url);
}

export function appleNotice(status?: string): string {
  if (status === "conflict")
    return "Ya hay una cuenta con ese correo. Ingresa con el método que usaste al registrarte.";
  if (status === "failed")
    return "No se pudo completar el acceso con Apple. Intenta de nuevo.";
  return "";
}

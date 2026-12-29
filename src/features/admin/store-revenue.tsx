"use client";

import { useResource } from "@/lib/use-resource";
import { Notice } from "@/components/ui";
import styles from "./store-revenue.module.css";

interface MonthlySales {
  month: string;
  platform: "ios" | "android";
  currency: string;
  milliunits: number;
  count: number;
}

export function StoreRevenue(): React.JSX.Element {
  const { data, loading, error } = useResource<MonthlySales[]>(
    "admin/store-revenue",
  );
  return (
    <section className={`panel ${styles.report}`}>
      <h2>Ventas móviles de Harkai</h2>
      <p className="muted">
        Publicaciones de negocios por mes. Importes brutos antes de comisiones,
        sin compras de prueba ni reembolsos registrados.
      </p>
      {error ? (
        <Notice error>{error}</Notice>
      ) : loading ? (
        <p>Cargando ventas…</p>
      ) : (
        <StoreBreakdown rows={data ?? []} />
      )}
    </section>
  );
}

export function StoreBreakdown({
  rows,
}: {
  rows: MonthlySales[];
}): React.JSX.Element {
  return (
    <div className={styles.stores}>
      {(["ios", "android"] as const).map((platform) => {
        const sales = rows.filter((row) => row.platform === platform);
        return (
          <section key={platform}>
            <h3>
              {platform === "ios" ? "iOS · App Store" : "Android · Google Play"}
            </h3>
            {!sales.length && <p className="muted">Sin ventas registradas</p>}
            {sales.map((row) => (
              <div className={styles.row} key={row.month + row.currency}>
                <span>
                  {new Intl.DateTimeFormat("es-PE", {
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(row.month + "-01T00:00:00Z"))}{" "}
                  · {row.count} {row.count === 1 ? "venta" : "ventas"}
                </span>
                <strong>
                  {row.currency
                    ? new Intl.NumberFormat("es-PE", {
                        style: "currency",
                        currency: row.currency,
                        currencyDisplay: "code",
                      }).format(row.milliunits / 1000)
                    : "Importe pendiente"}
                </strong>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

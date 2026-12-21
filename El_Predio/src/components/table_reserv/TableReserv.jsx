import { useEffect, useState } from "react";
import styles from "./TableReserv.module.css";
import api from "../../services/api";

const STATUS = {
  PendingPayment: { label: "Pendiente de pago", className: "bg-amber-100 text-amber-800" },
  Confirmed: { label: "Señada", className: "bg-green-100 text-green-800" },
  Cancelled: { label: "Cancelada", className: "bg-red-100 text-red-700" },
  Expired: { label: "Pago no completado", className: "bg-gray-100 text-gray-600" },
};

const getReservationUrl = (typeFilter, value) => {
  switch (typeFilter) {
    case "today":
      return "/Reservation/GetAllReservationDay/Filter-For-Today";
    case "court":
      return `/Reservation/GetAllReservationForCourt?courtName=${encodeURIComponent(value)}`;
    case "day":
      return `/Reservation/GetAllReservation/Filter-For-Day?date=${encodeURIComponent(value)}`;
    case "refunds":
      return "/Reservation/PendingRefunds";
    case "search":
      return `/Reservation/Search?q=${encodeURIComponent(value)}`;
    default:
      return "/Reservation/GetAll";
  }
};

const formatDate = (dateStr) => {
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
};
const formatMoney = (n) => `$${Number(n).toLocaleString("es-AR")}`;
const formatDateTime = (iso) => {
  const d = new Date(iso.endsWith("Z") ? iso : `${iso}Z`); // viene en UTC
  return `${d.toLocaleDateString("es-AR")} ${d.toTimeString().slice(0, 5)}`;
};

// Situación de la devolución, si la reserva se canceló con 24 hs o más
const getRefundBadge = (b) => {
  if (!b.refundReviewRequired) return null;
  if (!b.refundResolvedAt)
    return { label: "Revisar devolución", className: "bg-orange-100 text-orange-800" };
  return b.refundGranted
    ? { label: "Seña devuelta", className: "bg-blue-100 text-blue-800" }
    : { label: "Sin devolución", className: "bg-gray-100 text-gray-600" };
};

const whatsappClient = (b) => {
  const phone = `549${b.clientPhone}`; // teléfonos guardados como 341XXXXXXX
  const text = `Hola ${b.clientName}, te escribimos de El Predio por la cancelación de tu reserva de la cancha ${b.court} del ${formatDate(b.date)} a las ${b.time.slice(0, 5)} hs.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

const TableReserv = ({ typeFilter, value, onDataChanged }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get(getReservationUrl(typeFilter, value));
      setBookings(response.data);
    } catch (err) {
      console.log(err.message);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if ((typeFilter === "court" || typeFilter === "day") && !value) return;
    if (typeFilter === "search" && (value ?? "").trim().length < 2) {
      setBookings([]);
      setLoading(false);
      return;
    }
    fetchData();
  }, [typeFilter, value]);

  const resolveRefund = async (b, granted) => {
    const message = granted
      ? `¿Confirmás que le devolviste la seña de ${formatMoney(b.paidAmount)} a ${b.clientName}?\n\nLa devolución se hace desde tu cuenta de Mercado Pago; acá solo queda registrada.`
      : `¿Confirmás que a ${b.clientName} no le corresponde la devolución de la seña?`;

    if (!window.confirm(message)) return;

    try {
      await api.post(`/Reservation/${b.id}/ResolveRefund`, { granted });
      await fetchData();
      onDataChanged?.(); // para que la página actualice el aviso de pendientes
    } catch (error) {
      alert(error.response?.data?.message ?? "No se pudo registrar la decisión");
    }
  };

  const emptyMessage =
    typeFilter === "refunds"
      ? "No hay devoluciones pendientes de revisar."
      : typeFilter === "search"
        ? (value ?? "").trim().length < 2
          ? "Escribí un nombre, teléfono, email, número de reserva o de operación de Mercado Pago."
          : "No se encontraron reservas."
        : "No hay reservas para mostrar.";

  return (
    <div className={styles.booking_container}>
      <div className={styles.table_container}>
        <table className={styles.table_booking}>
          <thead>
            <tr>
              <th>Cancha</th>
              <th>Cliente</th>
              <th>Fecha y hora</th>
              <th>Teléfono</th>
              <th>Estado</th>
              <th>Seña pagada</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7}>
                  Cargando reservas<span className={styles.dots}></span>
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "1rem" }}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              bookings.map((b) => {
                const status = STATUS[b.status] ?? { label: b.status, className: "bg-gray-100 text-gray-600" };
                const refund = getRefundBadge(b);
                const needsReview = b.refundReviewRequired && !b.refundResolvedAt;

                return (
                  <tr key={b.id}>
                    <td className={styles.weight_normal}>
                      Cancha {b.court} (F{b.court.slice(0, 1)})
                    </td>
                    <td className={styles.weight_normal}>{b.clientName}</td>
                    <td className={styles.weight_normal}>
                      {formatDate(b.date)} · {b.time.slice(0, 5)} hs
                    </td>
                    <td className={styles.weight_normal}>{b.clientPhone}</td>
                    <td className={styles.weight_normal}>
                      <div className="flex flex-col items-center gap-1">
                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>
                          {status.label}
                        </span>
                        {refund && (
                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${refund.className}`}>
                            {refund.label}
                          </span>
                        )}
                        {b.cancelledAt && (
                          <span className="text-xs text-gray-400">
                            Reserva #{b.id}{b.mpPaymentId ? ` · Operación MP #${b.mpPaymentId}` : ""}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={styles.weight_normal}>
                      {b.paidAmount > 0 ? formatMoney(b.paidAmount) : "—"}
                    </td>
                    <td>
                      {needsReview ? (
                        <div className="flex flex-col gap-2 items-center">
                          <button
                            onClick={() => resolveRefund(b, true)}
                            className="rounded-full px-3 py-1 bg-blue-600 text-white text-xs font-bold"
                          >
                            Seña devuelta
                          </button>
                          <button
                            onClick={() => resolveRefund(b, false)}
                            className="rounded-full px-3 py-1 bg-gray-200 text-gray-800 text-xs font-bold"
                          >
                            No corresponde
                          </button>
                          <a
                            href={whatsappClient(b)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-green-700 font-bold underline"
                          >
                            Escribir al cliente
                          </a>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableReserv;
import { useEffect, useState } from "react";
import api from "../../services/api";
import { WHATSAPP_NUMBER, PHONE_NUMBER } from "../../utils/contacts/contact.js";

const TABS = [
  { key: "Proximas", label: "Próximas", empty: "No tenés reservas próximas." },
  { key: "Jugadas", label: "Jugadas", empty: "Todavía no jugaste ningún turno." },
  { key: "Canceladas", label: "Canceladas", empty: "No tenés reservas canceladas." },
];

const formatDate = (dateStr) => {
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};
const formatTime = (timeStr) => timeStr.slice(0, 5);
const formatMoney = (n) => `$${Number(n).toLocaleString("es-AR")}`;

// Nombre y color de cada estado
const getStatus = (b, tab) => {
  switch (b.status) {
    case "PendingPayment":
      return { label: "Pendiente de pago", className: "bg-amber-100 text-amber-800" };
    case "Confirmed":
      return tab === "Jugadas"
        ? { label: "Jugada", className: "bg-slate-100 text-slate-700" }
        : { label: "Señada", className: "bg-green-100 text-green-800" };
    case "Cancelled":
      return { label: "Cancelada", className: "bg-red-100 text-red-700" };
    case "Expired":
      return { label: "Pago no completado", className: "bg-gray-100 text-gray-600" };
    default:
      return { label: b.status, className: "bg-gray-100 text-gray-600" };
  }
};

// Texto de ayuda debajo del estado
const getStatusDetail = (b) => {
  if (b.status === "Cancelled" && b.refundReviewRequired)
    return "Consultá la devolución de la seña con el complejo";
  if (b.status === "Cancelled" && b.paidAmount > 0)
    return "Sin devolución de seña";

  if (b.status === "Confirmed") {
    const start = new Date(`${b.date}T${b.time}`);
    const deadline = new Date(start.getTime() - 24 * 60 * 60 * 1000);
    const now = new Date();

    if (deadline > now)
      return `Podés cancelar sin perder la seña hasta el ${deadline.toLocaleDateString("es-AR")} a las ${deadline.toTimeString().slice(0, 5)} hs`;
    if (start > now)
      return "Faltan menos de 24 hs: si cancelás, perdés la seña";
  }
  return null;
};

const whatsappLink = (b) => {
  const text = `Hola, cancelé mi reserva de la cancha ${b.court} del ${formatDate(b.date)} a las ${formatTime(b.time)} hs y quiero consultar por la devolución de la seña.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
};

const MyReservationsPage = () => {
  const [tab, setTab] = useState("Proximas");
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null); // { step: "preview" | "result", booking, info }
  const [working, setWorking] = useState(false);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/Reservation/GetMyReservation", { params: { status: tab } });
      setReservations(data);
    } catch (error) {
      console.error("Error al obtener reservas:", error);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, [tab]);

  // 1. Pedir al back qué pasaría si cancela
  const openCancel = async (booking) => {
    try {
      const { data } = await api.get(`/Reservation/${booking.id}/CancelPreview`);
      setModal({ step: "preview", booking, info: data });
    } catch (error) {
      alert(error.response?.data?.message ?? "No se pudo consultar la reserva");
    }
  };

  // 2. Cancelar de verdad
  const confirmCancel = async () => {
    setWorking(true);
    try {
      const { data } = await api.post(`/Reservation/${modal.booking.id}/Cancel`);
      setModal({ step: "result", booking: modal.booking, info: data });
      loadReservations();
    } catch (error) {
      setModal(null);
      alert(error.response?.data?.message ?? "No se pudo cancelar la reserva");
    } finally {
      setWorking(false);
    }
  };

  const hideReservation = async (booking) => {
    const ok = window.confirm(
      "La reserva se va a ocultar de tu historial. El complejo la sigue teniendo registrada. ¿Continuar?"
    );
    if (!ok) return;

    try {
      await api.post(`/Reservation/${booking.id}/Hide`);
      loadReservations();
    } catch (error) {
      alert(error.response?.data?.message ?? "No se pudo ocultar la reserva");
    }
  };

  const currentTab = TABS.find((t) => t.key === tab);

  return (
    <div
      className="flex justify-center min-h-screen bg-gray-50 overflow-x-hidden"
      style={{ fontFamily: 'Lexend, "Noto Sans", sans-serif' }}
    >
      <div className="flex flex-col items-center w-full max-w-[1200px] px-4">
        <div className="flex flex-wrap justify-between gap-3 p-12 w-full">
          <p className="text-[32px] font-bold leading-tight min-w-72">Mis Reservas</p>
        </div>

        <div className="max-h-[600px] w-full overflow-y-auto rounded-[10px] shadow-lg shadow-gray-300 bg-white">
          {/* Pestañas */}
          <div className="sticky top-0 z-20 w-full flex justify-around bg-white">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`p-4 flex-1 font-bold transition-all duration-200 ease-in-out hover:text-[#1990e5] ${
                  tab === t.key ? "text-[#1990e5] border-b-2 border-[#1990e5]" : "border-b border-gray-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <table className="w-full border-collapse">
            <thead className="sticky top-[57px] bg-white z-10">
              <tr className="text-left text-sm text-[#4e7997]">
                <th className="p-4 text-center">Cancha</th>
                <th className="p-4 text-center">Fecha y hora</th>
                <th className="p-4 text-center">Estado</th>
                <th className="p-4 text-center">Precio total</th>
                <th className="p-4 text-center">Seña pagada</th>
                <th className="p-4 text-center">Saldo en el complejo</th>
                <th className="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#4e7997]">
                    Cargando reservas<span className="ml-1 animate-pulse">...</span>
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#4e7997]">
                    {currentTab.empty}
                  </td>
                </tr>
              ) : (
                reservations.map((b) => {
                  const status = getStatus(b, tab);
                  const detail = getStatusDetail(b);

                  return (
                    <tr key={b.id} className="border-t border-gray-100 text-sm">
                      <td className="p-4 font-medium">
                        Cancha {b.court} (F{b.court.slice(0, 1)})
                      </td>
                      <td className="p-4">
                        {formatDate(b.date)} · {formatTime(b.time)} hs
                      </td>
                      <td className="p-4">
                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="p-4">{formatMoney(b.totalPrice)}</td>
                      <td className="p-4">{b.paidAmount > 0 ? formatMoney(b.paidAmount) : "—"}</td>
                      <td className="p-4">
                        {b.status === "Confirmed" && tab === "Proximas"
                          ? formatMoney(b.totalPrice - b.paidAmount)
                          : "—"}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-2 items-center">
                          {b.canPay && (
                            <a
                              href={b.paymentUrl}
                              className="rounded-full px-4 py-1.5 bg-[#1990e5] text-white text-xs font-bold"
                            >
                              Pagar seña
                            </a>
                          )}
                          {b.canCancel && (
                            <button
                              onClick={() => openCancel(b)}
                              className="rounded-full px-4 py-1.5 border border-red-300 text-red-600 text-xs font-bold hover:bg-red-50"
                            >
                              Cancelar reserva
                            </button>
                          )}
                          {b.canHide && (
                            <button
                              onClick={() => hideReservation(b)}
                              className="rounded-full px-4 py-1.5 bg-[#e7eef3] text-[#0e151b] text-xs font-bold hover:bg-gray-200"
                            >
                              Ocultar
                            </button>
                          )}
                          {!b.canPay && !b.canCancel && !b.canHide && <span className="text-gray-400">—</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de cancelación */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-[#0e151b]">
              {modal.step === "preview" ? "Cancelar reserva" : "Reserva cancelada"}
            </h2>
            <p className="text-sm text-[#4e7997] mt-1">
              Cancha {modal.booking.court} · {formatDate(modal.booking.date)} · {formatTime(modal.booking.time)} hs
            </p>

            <div
              className={`mt-4 rounded-xl p-4 text-sm ${
                modal.step === "preview" && modal.info.isLate
                  ? "bg-red-50 text-red-800 border border-red-200"
                  : "bg-[#e7eef3] text-[#0e151b]"
              }`}
            >
              {modal.step === "preview" && modal.info.isLate && <p className="font-bold mb-1">⚠️ Vas a perder la seña</p>}
              <p>{modal.info.message}</p>
            </div>

            {/* Contacto para gestionar la devolución */}
            {modal.step === "result" && modal.info.refundReviewRequired && (
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={whatsappLink(modal.booking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full h-10 flex items-center justify-center bg-green-600 text-white text-sm font-bold"
                >
                  Escribir al complejo por WhatsApp
                </a>
                <p className="text-xs text-center text-[#4e7997]">o llamá al {PHONE_NUMBER}</p>
              </div>
            )}

            <div className="mt-6 flex gap-3 justify-end">
              {modal.step === "preview" && modal.info.canCancel ? (
                <>
                  <button
                    onClick={() => setModal(null)}
                    disabled={working}
                    className="rounded-full h-10 px-5 bg-[#e7eef3] text-[#0e151b] text-sm font-bold"
                  >
                    Volver
                  </button>
                  <button
                    onClick={confirmCancel}
                    disabled={working}
                    className="rounded-full h-10 px-5 bg-red-600 text-white text-sm font-bold disabled:opacity-60"
                  >
                    {working
                      ? "Cancelando..."
                      : modal.info.isLate
                      ? "Cancelar y perder la seña"
                      : "Cancelar reserva"}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setModal(null)}
                  className="rounded-full h-10 px-5 bg-[#1990e5] text-white text-sm font-bold"
                >
                  Cerrar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReservationsPage;
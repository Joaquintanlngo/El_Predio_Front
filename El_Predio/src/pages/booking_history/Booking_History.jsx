import { useEffect, useState } from "react";
import api from "../../services/api";
import AgendaView from "../../components/agenda/AgendaView";
import TableReserv from "../../components/table_reserv/TableReserv";
import styles from "./Booking_History.module.css";

const Booking_History = () => {
  const [section, setSection] = useState("agenda");
  const [pendingRefunds, setPendingRefunds] = useState(0);

  const loadPendingRefunds = async () => {
    try {
      const { data } = await api.get("/Reservation/PendingRefunds");
      setPendingRefunds(data.length);
    } catch {
      setPendingRefunds(0);
    }
  };

  useEffect(() => {
    loadPendingRefunds();
  }, []);

  const tabs = [
    { key: "agenda", label: "Agenda" },
    { key: "refunds", label: "Devoluciones", badge: pendingRefunds },
    { key: "search", label: "Buscar" },
  ];

  return (
    <div>
      <div className={styles.title_container}>
        <h1>
          <span className={styles.grey_title}>Inicio</span>
          /Panel del complejo
        </h1>
      </div>

      {/* Pestañas */}
      <div className="flex gap-2 px-8 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setSection(t.key)}
            className={`px-4 py-3 font-bold flex items-center gap-2 ${
              section === t.key ? "text-[#1990e5] border-b-2 border-[#1990e5]" : "text-[#0e151b]"
            }`}
          >
            {t.label}
            {t.badge > 0 && (
              <span className="rounded-full bg-orange-500 text-white text-xs px-2 py-0.5">{t.badge}</span>
            )}
          </button>
        ))}
      </div>

      {/* Aviso de devoluciones pendientes, visible desde la agenda */}
      {section === "agenda" && pendingRefunds > 0 && (
        <div className="mx-8 mt-4 rounded-xl bg-orange-50 border border-orange-200 p-4 flex justify-between items-center gap-4">
          <p className="text-orange-800 text-sm">
            Tenés <strong>{pendingRefunds}</strong>{" "}
            {pendingRefunds === 1 ? "cancelación" : "cancelaciones"} para revisar si corresponde devolver la seña.
          </p>
          <button
            onClick={() => setSection("refunds")}
            className="rounded-full px-4 py-1.5 bg-orange-600 text-white text-xs font-bold whitespace-nowrap"
          >
            Ver devoluciones
          </button>
        </div>
      )}

      {section === "agenda" && <AgendaView />}
      {section === "refunds" && <TableReserv typeFilter="refunds" onDataChanged={loadPendingRefunds} />}
      {section === "search" && <TableReserv typeFilter="all" />}
    </div>
  );
};

export default Booking_History;
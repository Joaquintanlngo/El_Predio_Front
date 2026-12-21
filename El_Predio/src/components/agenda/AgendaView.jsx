import { useEffect, useState } from "react";
import api from "../../services/api";

const VIEW_KEY = "agenda-view"; // para recordar la vista elegida

const toLocalISODate = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (dateStr, n) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return toLocalISODate(new Date(y, m - 1, d + n));
};

const formatDayLabel = (dateStr) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("es-AR", { weekday: "long", day: "2-digit", month: "2-digit" });
};

const formatMoney = (n) => `$${Number(n).toLocaleString("es-AR")}`;
const whatsappLink = (phone) => `https://wa.me/549${phone}`;

// Una celda de la grilla
const SlotCell = ({ slot }) => {
    const base = "min-w-[120px] h-[76px] rounded-lg p-2 text-xs leading-snug";

    if (!slot)
        return (
            <div className={`${base} border border-dashed border-gray-300 text-gray-400 flex items-center justify-center`}>
                Libre
            </div>
        );

    if (slot.status === "PendingPayment")
        return (
            <div className={`${base} bg-gray-100 text-gray-500 flex items-center justify-center text-center`}>
                Pago en curso
            </div>
        );

    return (
        <div className={`${base} bg-green-100 text-green-900`}>
            <p className="font-bold truncate">{slot.clientName}</p>
            <p>Cobrar {formatMoney(slot.balanceDue)}</p>
            <a href={whatsappLink(slot.clientPhone)} target="_blank" rel="noopener noreferrer" className="underline">
                {slot.clientPhone}
            </a>
        </div>
    );
};

const AgendaView = () => {
    const today = toLocalISODate(new Date());
    const [date, setDate] = useState(today);
    const [view, setView] = useState(() => localStorage.getItem(VIEW_KEY) ?? "grid");
    const [agenda, setAgenda] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Recordar la vista que eligió el dueño
    useEffect(() => {
        localStorage.setItem(VIEW_KEY, view);
    }, [view]);

    // Cargar la agenda del día, y refrescarla cada minuto
    useEffect(() => {
        let cancelled = false;

        const load = async (showLoading) => {
            if (showLoading) setLoading(true);
            setError("");
            try {
                const { data } = await api.get("/Reservation/Agenda", { params: { date } });
                if (!cancelled) setAgenda(data);
            } catch (e) {
                if (!cancelled) {
                    setError(e.response?.data?.message ?? "No se pudo cargar la agenda");
                    setAgenda(null);
                }
            } finally {
                if (!cancelled && showLoading) setLoading(false);
            }
        };

        load(true);
        const interval = setInterval(() => load(false), 60000);

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [date]);

    const slotMap = new Map((agenda?.slots ?? []).map((s) => [`${s.courtId}-${s.time}`, s]));

    // La grilla define el ancho del bloque; la lista usa un ancho máximo cómodo
    const containerClass = view === "grid" ? "w-fit mx-auto" : "w-full max-w-[760px] mx-auto";

    return (
        <div className="flex flex-col gap-4 px-8 py-4">
            {agenda && !loading && (
                <>
                    {/* Resumen de plata */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#e7eef3] p-4">
                            <p className="text-sm text-[#4e7997]">Señas cobradas</p>
                            <p className="text-2xl font-bold">{formatMoney(agenda.summary.depositsCollected)}</p>
                        </div>
                        <div className="rounded-xl bg-[#e7eef3] p-4">
                            <p className="text-sm text-[#4e7997]">A cobrar en el complejo</p>
                            <p className="text-2xl font-bold">{formatMoney(agenda.summary.balanceToCollect)}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#4e7997]">
                        <span>{agenda.summary.confirmedCount} turnos señados</span>
                        {agenda.summary.depositsRetained > 0 && (
                            <span>Señas retenidas por cancelaciones: {formatMoney(agenda.summary.depositsRetained)}</span>
                        )}
                        {agenda.summary.pendingPayments > 0 && <span>{agenda.summary.pendingPayments} pago(s) en curso</span>}
                    </div>

                    {/* Selector de vista */}
                    <div className="flex justify-center gap-2">
                        {[
                            ["grid", "Grilla"],
                            ["list", "Lista"],
                        ].map(([key, label]) => (
                            <button
                                key={key}
                                onClick={() => setView(key)}
                                aria-pressed={view === key}
                                className={`rounded-full px-4 h-9 text-sm font-bold ${view === key ? "bg-[#1990e5] text-white" : "bg-[#e7eef3] text-[#0e151b]"}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </>
            )}

            {/* Barra del día + grilla/lista: mismo ancho y centrados */}
            <div className="overflow-x-auto">
                <div className={`${containerClass} flex flex-col gap-3`}>
                    {/* Navegación por días */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <button onClick={() => setDate(addDays(date, -1))} className="rounded-full h-9 w-9 bg-[#e7eef3] font-bold" aria-label="Día anterior">
                                ‹
                            </button>
                            <p className="text-lg font-bold capitalize text-center min-w-[180px]">
                                {date === today ? "Hoy · " : ""}
                                {formatDayLabel(date)}
                            </p>
                            <button onClick={() => setDate(addDays(date, 1))} className="rounded-full h-9 w-9 bg-[#e7eef3] font-bold" aria-label="Día siguiente">
                                ›
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            {date !== today && (
                                <button onClick={() => setDate(today)} className="rounded-full px-4 h-9 bg-[#e7eef3] text-sm font-bold">
                                    Hoy
                                </button>
                            )}
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => e.target.value && setDate(e.target.value)}
                                className="border border-gray-300 rounded-lg h-9 px-2 text-sm"
                            />
                        </div>
                    </div>

                    {loading && <p className="text-[#4e7997]">Cargando agenda...</p>}
                    {error && <p className="text-red-600">{error}</p>}

                    {/* Vista grilla */}
                    {agenda && !loading && view === "grid" && (
                        <table className="border-separate border-spacing-1">
                            <thead>
                                <tr>
                                    <th></th>
                                    {agenda.courts.map((c) => (
                                        <th key={c.id} className="text-sm font-medium text-[#4e7997] px-2">
                                            {c.name}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {agenda.hours.map((h) => (
                                    <tr key={h}>
                                        <td className="text-sm text-[#4e7997] pr-2 whitespace-nowrap">{h}</td>
                                        {agenda.courts.map((c) => (
                                            <td key={c.id}>
                                                <SlotCell slot={slotMap.get(`${c.id}-${h}`)} />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {/* Vista lista */}
                    {agenda && !loading && view === "list" && (
                        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
                            {agenda.hours.map((h) => {
                                const slots = agenda.slots.filter((s) => s.time === h);
                                const free = agenda.courts.length - slots.length;

                                return (
                                    <div key={h} className="flex gap-4 p-3 border-b border-gray-100 last:border-b-0">
                                        <p className="font-bold w-14 shrink-0">{h}</p>
                                        <div className="flex-1 flex flex-col gap-2">
                                            {slots.map((s) =>
                                                s.status === "PendingPayment" ? (
                                                    <p key={s.reservationId} className="text-sm text-gray-500">
                                                        Cancha {s.court} · Pago en curso
                                                    </p>
                                                ) : (
                                                    <div key={s.reservationId}>
                                                        <p className="text-sm font-medium">
                                                            Cancha {s.court} · {s.clientName}
                                                        </p>
                                                        <p className="text-xs text-[#4e7997]">
                                                            Cobrar {formatMoney(s.balanceDue)} ·{" "}
                                                            <a href={whatsappLink(s.clientPhone)} target="_blank" rel="noopener noreferrer" className="underline">
                                                                {s.clientPhone}
                                                            </a>
                                                        </p>
                                                    </div>
                                                )
                                            )}
                                            <p className="text-xs text-gray-400">
                                                {free === 0 ? "Sin canchas libres" : `${free} ${free === 1 ? "cancha libre" : "canchas libres"}`}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AgendaView;
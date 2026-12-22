import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { FaCalendarAlt } from "react-icons/fa";
import api from "../../services/api";
import { toLocalISODate, addDays, formatDayLabel } from "../../utils/dates";

const Field_Finder_Page = () => {
  const navigate = useNavigate();
  const hours = ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
  const [fields, setFields] = useState([]);

  const today = toLocalISODate(new Date());
  const [date, setDate] = useState(today);
  const dateInputRef = useRef(null);

  // Abre el calendario nativo del input invisible
  const openPicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus(); // navegadores viejos
      input.click();
    }
  };

  const handleReserve = (field, time) => {
    navigate("/confirm", {
      state: {
        field,
        hour: time,
        day: date,
      },
    });
  };

  useEffect(() => {
    const fetchFields = async () => {
      try {
        const response = await api.get("/Court/Get");
        setFields(response.data);
      } catch (error) {
        console.error("Error al traer las canchas:", error);
      }
    };

    fetchFields();
  }, []);

  // Se calculan una sola vez por render, no en cada celda
  const now = new Date();
  const isToday = date === today;
  const currentTime =
    now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");

  return (
    <div className="layout-container flex h-full grow flex-col">
      <main className="px-40 flex flex-1 justify-center py-5">
        <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
          {/* Título */}
          <div className="flex flex-wrap justify-between gap-3 p-4">
            <p className="text-[#0e151b] tracking-light text-[32px] font-bold leading-tight min-w-72">
              Reservar una cancha de fútbol
            </p>
          </div>

          <h2 className="text-[#0e151b] text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-2">
            Canchas disponibles
          </h2>

          <div className="px-4 py-3">
            <div className="overflow-hidden rounded-xl border border-[#d0dde7] bg-slate-50">
              {/* Cabecera: el día, como parte de la tabla */}
              <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-[#d0dde7]">
                <button
                  onClick={() => setDate(addDays(date, -1))}
                  disabled={date <= today}
                  className="rounded-full h-9 w-9 bg-[#e7eef3] font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Día anterior"
                >
                  ‹
                </button>

                <div className="relative flex flex-col items-center">
                  <button
                    onClick={openPicker}
                    className="flex items-center gap-2 rounded-lg px-3 py-1 text-lg font-bold capitalize hover:bg-[#e7eef3] transition-colors"
                    aria-label="Elegir otra fecha"
                  >
                    {isToday ? "Hoy · " : ""}
                    {formatDayLabel(date)}
                    <FaCalendarAlt className="text-base text-[#4e7997]" />
                  </button>

                  {/* {!isToday && (
                    <button onClick={() => setDate(today)} className="text-xs font-bold text-[#1990e5]">
                      Volver a hoy
                    </button>
                  )} */}

                  {/* Input invisible: solo se usa para mostrar el calendario */}
                  <input
                    ref={dateInputRef}
                    type="date"
                    value={date}
                    min={today}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value && value >= today) setDate(value);
                    }}
                    className="absolute inset-0 opacity-0 pointer-events-none"
                    tabIndex={-1}
                    aria-hidden="true"
                  />
                </div>

                <button
                  onClick={() => setDate(addDays(date, 1))}
                  className="rounded-full h-9 w-9 bg-[#e7eef3] font-bold"
                  aria-label="Día siguiente"
                >
                  ›
                </button>
              </div>

              {/* Grilla de turnos */}
              <table className="table-fixed w-full text-center">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="w-[140px] px-4 py-3 text-sm font-medium leading-normal text-[#0e151b]">Fútbol</th>
                    {hours.map((hour) => (
                      <th key={hour} className="w-30 px-4 py-3 text-sm font-medium leading-normal text-[#4e7997]">
                        {hour} hs
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field) => (
                    <tr key={field.id} className="border-t border-t-[#d0dde7]">
                      <td className="px-4 py-3 text-sm text-[#0e151b]">Cancha {field.name}</td>
                      {hours.map((hour) => {
                        const isReserved = field.reservations?.some(
                          (r) => r.date === date && r.time.slice(0, 5) === hour
                        );
                        const isPastHour = isToday && hour <= currentTime;
                        const isDisabled = isReserved || isPastHour;

                        return (
                          <td
                            key={hour}
                            className={`px-4 py-2 text-sm font-bold tracking-[0.015em] ${
                              isDisabled
                                ? "text-gray-400 bg-gray-100 cursor-not-allowed"
                                : "text-[#4e7997] cursor-pointer hover:bg-blue-100 hover:text-blue-700 transition-colors"
                            }`}
                            onClick={() => {
                              if (!isDisabled) handleReserve(field, hour);
                            }}
                          >
                            {hour}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Field_Finder_Page;
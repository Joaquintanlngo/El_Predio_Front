// Fecha en formato "yyyy-MM-dd" usando la hora local (no UTC)
export const toLocalISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Suma (o resta) días a una fecha "yyyy-MM-dd"
export const addDays = (dateStr, n) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return toLocalISODate(new Date(y, m - 1, d + n));
};

// "lunes 21/12"
export const formatDayLabel = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const weekday = new Date(y, m - 1, d).toLocaleDateString("es-AR", { weekday: "long" });
  return `${weekday} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
};
import { useEffect, useState } from "react";

const CountdownTimer = ({ expiresAt, onExpire }) => {
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  useEffect(() => {
    const expiration = new Date(expiresAt).getTime();
    let interval;

    const update = () => {
      const remaining = Math.floor((expiration - Date.now()) / 1000);
      setSecondsRemaining(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onExpire?.();
      }
    };

    interval = setInterval(update, 1000);
    update(); // actualización inicial

    return () => clearInterval(interval);
  }, [expiresAt]);

  const safeSeconds = Math.max(secondsRemaining, 0);
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const seconds = String(safeSeconds % 60).padStart(2, "0");

  return (
    <div className="flex gap-4 py-6 px-4">
      {[["Minutos", minutes], ["Segundos", seconds]].map(([label, value]) => (
        <div key={label} className="flex grow basis-0 flex-col items-stretch gap-4">
          <div className="flex h-14 grow items-center justify-center rounded-xl px-3 bg-[#e7eef3]">
            <p className="text-[#0e151b] text-lg font-bold leading-tight tracking-[-0.015em]">
              {value}
            </p>
          </div>
          <div className="flex items-center justify-center">
            <p className="text-[#0e151b] text-sm font-normal leading-normal">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CountdownTimer;
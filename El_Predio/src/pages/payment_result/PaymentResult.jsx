import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const messages = {
  approved: {
    title: "¡Pago aprobado!",
    text: "Tu seña fue registrada. En unos segundos vas a ver la reserva como Señada en Mis reservas.",
  },
  pending: {
    title: "Pago pendiente",
    text: "Mercado Pago está procesando tu pago. Si no se acredita antes de que venza la reserva, el horario se libera.",
  },
  rejected: {
    title: "El pago no se pudo completar",
    text: "No se realizó ningún cobro. Podés volver a intentarlo reservando de nuevo.",
  },
};

const PaymentResult = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const status = params.get("status") ?? params.get("collection_status");
  const info = messages[status] ?? messages.rejected;

  useEffect(() => {
    localStorage.removeItem("reservation-data");
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4 text-center">
      <h1 className="text-[32px] font-bold text-[#0e151b]">{info.title}</h1>
      <p className="text-[#4e7997] max-w-[480px]">{info.text}</p>
      <div className="flex gap-3 mt-4">
        <button
          onClick={() => navigate("/myReservation")}
          className="rounded-full h-10 px-6 bg-[#1990e5] text-white text-sm font-bold"
        >
          Ver mis reservas
        </button>
        <button
          onClick={() => navigate("/field")}
          className="rounded-full h-10 px-6 bg-[#e7eef3] text-[#0e151b] text-sm font-bold"
        >
          Reservar otra cancha
        </button>
      </div>
    </div>
  );
};

export default PaymentResult;
import { Route, Routes } from "react-router-dom";
import Layout from "../components/layout/Layout";

import Booking_History from "../pages/booking_history/Booking_History";
import Protected from "../services/protected/Protected";
import LoginPage from "../pages/login_Page/LoginPage";
import RegisterPage from "../pages/register_Page/RegisterPage";
import Home_Page from "../pages/home_page/Home_Page";
import Field_Finder_Page from "../pages/Field_Finder_Page/Field_Finder_Page";
import ConfirmReservation from "../components/confirmReservation/ConfirmReservation";
import MyProfile from "../pages/myProfile/MyProfile";
import ReservationSummary from "../components/reservationSummary/ReservationSummary";
import MyReservationsPage from "../pages/my_Reservation_Page/MyReservationPage";
import My_Fields_Page from "../pages/fields_page/My_Fields_Page";
import Field_Details_Page from "../pages/field_details_page/Field_Details_Page";
import PaymentResult from "../pages/payment_result/PaymentResult";

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Layout />}>

                {/* Públicas */}
                <Route index element={<Home_Page />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/field" element={<Field_Finder_Page />} />
                <Route path="/pago/resultado" element={<PaymentResult />} />

                {/* Usuario logueado (cliente o admin) */}
                <Route path="/confirm" element={
                    <Protected roles={["SysAdmin", "Client"]}>
                        <ConfirmReservation />
                    </Protected>
                } />
                <Route path="/myReservation" element={
                    <Protected roles={["SysAdmin", "Client"]}>
                        <MyReservationsPage />
                    </Protected>
                } />
                <Route path="/myprofile" element={
                    <Protected roles={["SysAdmin", "Client"]}>
                        <MyProfile />
                    </Protected>
                } />

                {/* Solo admin */}
                <Route path="/reserv" element={
                    <Protected roles={["SysAdmin"]}>
                        <Booking_History />
                    </Protected>
                } />
                <Route path="/myfields" element={
                    <Protected roles={["SysAdmin"]}>
                        <My_Fields_Page />
                    </Protected>
                } />
                <Route path="/fieldDetails" element={
                    <Protected roles={["SysAdmin"]}>
                        <Field_Details_Page />
                    </Protected>
                } />

            </Route>

            {/* Fuera del Layout: resumen y pago de la reserva */}
            <Route path="/reservation" element={
                <Protected roles={["SysAdmin", "Client"]}>
                    <ReservationSummary />
                </Protected>
            } />
        </Routes>
    );
}
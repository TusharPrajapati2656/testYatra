import { BrowserRouter, Route, Routes } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import { AuthProvider } from "./context/AuthContext";
import BookingApp from "./booking/BookingApp";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="*" element={<BookingApp />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

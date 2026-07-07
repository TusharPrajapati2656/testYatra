import { BrowserRouter, Route, Routes } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import BookingApp from "./booking/BookingApp";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<BookingApp />} />
      </Routes>
    </BrowserRouter>
  );
}

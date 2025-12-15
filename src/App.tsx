import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Categories from "./pages/Categories";
import Transactions from "./pages/Transactions";

function App() {
  return (
    <AuthProvider>
        <BrowserRouter>
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="movimientos" element={<Transactions />} />
                <Route path="categorias" element={<Categories />} />
              </Route>
            </Route>
        </Routes>
        </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

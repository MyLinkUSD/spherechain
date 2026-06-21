import { Route, Routes, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import NodesPage from "./pages/NodesPage";
import WalletPage from "./pages/WalletPage";
import SpherePage from "./pages/SpherePage";
import SearchPage from "./pages/SearchPage";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/nodes" element={<NodesPage />} />
        <Route path="/wallet/:address" element={<WalletPage />} />
        <Route path="/sphere/:hash" element={<SpherePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;

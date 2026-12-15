import { Routes, Route } from "react-router-dom";
import { MainLayoutTemplate } from "./presentation/templates/MainLayoutTemplate";

import "./App.css";
import { LoginPage } from "./presentation/pages/LoginPage";
import { PautasListPage } from "./presentation/pages/PautasListPage";
import { PautaDetailPage } from "./presentation/pages/PautaDetailPage";
import { VotacaoPage } from "./presentation/pages/VotacaoPage";

function App() {
  return (
    <Routes>
      <Route element={<MainLayoutTemplate />}>
        <Route path="/" element={<LoginPage />} />
        <Route path="/pautas" element={<PautasListPage />} />
        <Route path="/pautas/:id" element={<PautaDetailPage />} />
        <Route path="/votar/:sessaoId" element={<VotacaoPage />} />
      </Route>
    </Routes>
  );
}

export default App;

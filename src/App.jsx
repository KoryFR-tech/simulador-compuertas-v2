import {BrowserRouter, Routes, Route, Link, useNavigate} from 'react-router-dom';
import MenuPrincipal from './Components/MenuPrincipal';
import MenuCompuertas from './Components/MenuCompuertas';
import CompuertaAnd from './Components/CompuertaAnd';
import CompuertaOr from './Components/CompuertaOr';
import CompuertaXor from './Components/CompuertaXor';
import CalculoIntegral from './Components/CalculoIntegral';

export default function App() {
    return(
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MenuPrincipal />} />
                <Route path="/compuertas" element={<MenuCompuertas />} />
                <Route path="/and" element={<CompuertaAnd />} />
                <Route path="/or" element={<CompuertaOr />} />
                <Route path="/xor" element={<CompuertaXor />} />
                <Route path="/calculo-integral" element={<CalculoIntegral />} />
                <Route path="*" element={<MenuPrincipal />} />
            </Routes>
        </BrowserRouter>
    );
}

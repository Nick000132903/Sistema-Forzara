import { Routes,Route,Navigate } from 'react-router-dom';
import { PrivateRoute } from './PrivateRoute';
import { PublicRoute } from './PublicRoute';
import Shell from '../app/Shell';
import Dashboard from '../pages/Operacional/Dashboard';
import Estoque from '../pages/Operacional/Estoque';
import Movimentacoes from '../pages/Operacional/Movimentacoes';
import { Produtos,Vendas } from '../pages/Operacional/ProdutosVendas';
import Aprovacoes from '../pages/Operacional/Aprovacoes';
import Fornecedores from '../pages/Operacional/Fornecedores';
import { Relatorios,CMVDetalhado } from '../pages/Operacional/Relatorios';
import Agenda from '../pages/Operacional/Agenda';
import Configuracoes from '../pages/Operacional/Configuracoes';
import Login from '../pages/Login';
import EsqueceuSenha from '../pages/EsqueceuSenha';
import AtualizarSenha from '../pages/AtualizarSenha';
export function AppRoutes(){return <Routes><Route path="/login" element={<PublicRoute><Login/></PublicRoute>}/><Route path="/esqueceu-senha" element={<EsqueceuSenha/>}/><Route path="/atualizar-senha" element={<AtualizarSenha/>}/><Route element={<PrivateRoute><Shell/></PrivateRoute>}><Route index element={<Dashboard/>}/><Route path="dashboard" element={<Navigate to="/" replace/>}/><Route path="estoque" element={<Estoque/>}/><Route path="movimentacoes" element={<Movimentacoes/>}/><Route path="produtos" element={<Produtos/>}/><Route path="vendas" element={<Vendas/>}/><Route path="aprovacoes" element={<Aprovacoes/>}/><Route path="fornecedores" element={<Fornecedores/>}/><Route path="relatorios" element={<PrivateRoute manager><Relatorios/></PrivateRoute>}/><Route path="cmv" element={<PrivateRoute manager><CMVDetalhado/></PrivateRoute>}/><Route path="agenda" element={<Agenda/>}/><Route path="configuracoes" element={<Configuracoes/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;}

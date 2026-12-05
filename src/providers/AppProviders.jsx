import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { EmpresaProvider } from '../contexts/EmpresaContext';
import { ThemeProvider } from '../contexts/ThemeContext';
export function AppProviders({children}){return <BrowserRouter><ThemeProvider><AuthProvider><EmpresaProvider>{children}</EmpresaProvider></AuthProvider></ThemeProvider></BrowserRouter>;}

import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Page1Auth from './pages/Page1Auth.jsx';
import Page2Form from './pages/Page2Form.jsx';
import Page3Home from './pages/Page3Home.jsx';
import Page4Catalog from './pages/Page4Catalog.jsx';
import Page5Dashboard from './pages/Page5Dashboard.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Page3Home />} />
          <Route path="/auth" element={<Page1Auth />} />
          <Route
            path="/admin/produits"
            element={
              <ProtectedRoute adminOnly>
                <Page2Form />
              </ProtectedRoute>
            }
          />
          <Route path="/catalogue" element={<Page4Catalog />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute adminOnly>
                <Page5Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Page3Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
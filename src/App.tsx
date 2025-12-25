import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { TestRunnerPage } from './pages/TestRunnerPage';
import { BatteryIntro } from './pages/BatteryIntro';
import { SimulationPage } from './pages/SimulationPage';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/test/:subtestId" element={<TestRunnerPage />} />
              <Route path="/simulation/:batteryId/intro" element={<BatteryIntro />} />
              <Route path="/simulation/:batteryId/start" element={<SimulationPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

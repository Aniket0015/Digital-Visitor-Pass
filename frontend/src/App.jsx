import "./App.css";
import { AuthProvider } from "./controllers/AuthContext";
import Navbar from "../src/components/Navbar"
import AppRoutes from "./routes/AppRoutes";

const App = () => {
  return (
    <AuthProvider>
     
      <AppRoutes />
    </AuthProvider>
  );
};

export default App;

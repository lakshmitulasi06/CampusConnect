import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './components/Signup';
import Signin from './components/Signin';
import Home from './components/Home';
import './styles/Auth.css';
import './styles/Home.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-viewport">
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/home" element={<Home />} />
          <Route path="/" element={<Navigate to="/signin" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
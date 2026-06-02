import { BrowserRouter } from 'react-router-dom';
import './styles/global.css';
import { AppProvider } from './app/AppContext';
import { AppRoutes } from './routes/AppRoutes';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;

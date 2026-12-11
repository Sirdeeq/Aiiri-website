import { MotionConfig } from 'motion/react';
import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from '@/routes/AppRouter';
import { ServerReadinessProvider } from '@/context/ServerReadinessContext';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ServerReadinessProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </ServerReadinessProvider>
    </MotionConfig>
  );
}

export default App;

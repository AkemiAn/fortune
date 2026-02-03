import { useEffect, useState } from 'react'
import useLocalStorage from './hooks/useLocalStorage'
import History from './components/History'
import Wheel from './components/Wheel'
import './style/App.scss'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  const [history, setHistory] = useLocalStorage('wheelHistory', []);
  const [stats, setStats] = useLocalStorage('wheelStats', {
    totalAttempts: 0,
    wins: 0,
    loses: 0,
    todayAttempts: 0,
    lastResetDate: new Date().toDateString(),
  })
  const [isSpinning, setIsSpinning] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const today = new Date().toDateString();
    if (stats.lastResetDate !== today) {
        setStats(prev => ({
            ...prev,
            todayAttempts:0,
            lastResetDate: today,
        }));
        setAttemptsLeft(5);
    } else {
        setAttemptsLeft(5 - stats.todayAttempts);
    }
  }, []);


  const showNotification = (message, type = 'error') => {
    setNotification({message, type});
  }
  const handleSpinComplete = (prize, index) => {
    const newHistoryItem = {
        prize: prize.text,
        isWin: prize.isWin,
        timestamp: new Date().toISOString(),
        index: index
    };
    setHistory(prev => [newHistoryItem, ...prev.slice(0, 20)]);
    setStats(prev => ({
        ...prev,
        totalAttempts:prev.totalAttempts +1,
        todayAttempts:prev.todayAttempts +1,
        wins: prize.isWin ?  prev.loses +1 : prev.loses,
    }));
    setAttemptsLeft(prev => Math.max(0, prev -1));
  }

  const handleClearHistory = () => {
    if (window.confirm("Вы уверены, что хотите очистить историю, жаным?")) {
        setHistory([]);
        setStats({
            totalAttempts: 0,
            wins: 0,
            loses: 0,
            todayAttempts: stats.todayAttempts,
            lastResetDate: stats.lastResetDate
        })
    }
  }
  return (
    <div className="app">
       
        <div className="wheel-container">
             <h1 className='fortunetitle'>КОЛЕСО ФОРТУНЫ</h1>
             
            <Wheel 
            onSpinComplete={handleSpinComplete}
            attemptsLeft={attemptsLeft}
            isSpinning={isSpinning}
            setIsSpinning={setIsSpinning}
            showNotification={showNotification}
            />
        </div>
        <ErrorBoundary>
        <History 
        history={history}
        stats={stats}
        onClearHistory={handleClearHistory}
        />
        </ErrorBoundary>
    </div>
  )
}

export default App

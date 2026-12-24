import { Route, Routes } from 'react-router-dom';
import { getActiveTopics } from './data/repository';
import { useTheme } from './hooks/useTheme';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { TopicPage } from './pages/TopicPage';
import { ArticlePage } from './pages/ArticlePage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  const topics = getActiveTopics();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <Header topics={topics} theme={theme} onToggleTheme={toggleTheme} />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tema/:slug" element={<TopicPage />} />
          <Route path="/post/:slug" element={<ArticlePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;

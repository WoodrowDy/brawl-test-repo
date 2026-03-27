import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>Home</div>} />
        {/* 여기에 기능 라우트를 추가하세요 (Build 시 안내됩니다) */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;

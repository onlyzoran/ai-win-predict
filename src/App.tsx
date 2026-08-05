import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/AppLayout'
import HomePage from '@/pages/HomePage'
import TournamentPage from '@/pages/TournamentPage'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="tournament/:id" element={<TournamentPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

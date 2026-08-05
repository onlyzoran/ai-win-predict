import { Route, Routes } from 'react-router'
import { AppLayout } from '@/components/AppLayout'
import HomePage from '@/pages/HomePage'
import TournamentPage from '@/pages/TournamentPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tournament/:id" element={<TournamentPage />} />
      </Route>
    </Routes>
  )
}

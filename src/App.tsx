import { useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useSettingsStore } from '@/store/settingsStore'
import { SetupScreen } from '@/components/screens/SetupScreen'
import { GameScreen } from '@/components/screens/GameScreen'
import { AdminPanel } from '@/components/teacher/AdminPanel'

export default function App() {
  const phase = useGameStore((s) => s.state.phase)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const [adminOpen, setAdminOpen] = useState(false)

  if (adminOpen) {
    return <AdminPanel onClose={() => setAdminOpen(false)} />
  }

  const isSetup = phase === 'IDLE' || phase === 'SETUP'

  return (
    <div className={`flex h-dvh flex-col bg-bg ${reducedMotion ? 'reduced-motion' : ''}`}>
      <main className="flex-1 overflow-y-auto">
        {isSetup ? (
          <SetupScreen onOpenAdmin={() => setAdminOpen(true)} />
        ) : (
          <GameScreen />
        )}
      </main>
    </div>
  )
}

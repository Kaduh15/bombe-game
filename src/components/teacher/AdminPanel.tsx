import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { WordManager } from './WordManager'
import { StudentManager } from './StudentManager'
import { SettingsPanel } from './SettingsPanel'

type Tab = 'words' | 'students' | 'settings'

const TABS: Array<{ id: Tab; label: string; icon: string }> = [
  { id: 'words', label: 'Palavras', icon: '📚' },
  { id: 'students', label: 'Alunos', icon: '🧒' },
  { id: 'settings', label: 'Ajustes', icon: '⚙️' },
]

interface AdminPanelProps {
  onClose: () => void
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [tab, setTab] = useState<Tab>('words')

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <header className="flex items-center justify-between border-b border-surface-2 px-4 py-3">
        <h1 className="font-word text-2xl text-ink">Painel da professora</h1>
        <Button variant="ghost" size="md" onClick={onClose}>
          ← Voltar ao jogo
        </Button>
      </header>

      <nav
        className="flex gap-2 border-b border-surface-2 px-4 py-2"
        role="tablist"
        aria-label="Seções do painel"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[44px] rounded-xl px-4 py-2 font-bold transition-colors ${
              tab === t.id
                ? 'bg-accent text-bg'
                : 'bg-surface-2 text-ink hover:bg-surface'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </nav>

      <main className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex justify-center">
          {tab === 'words' && <WordManager />}
          {tab === 'students' && <StudentManager />}
          {tab === 'settings' && <SettingsPanel />}
        </div>
      </main>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useWordStore } from '@/store/wordStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function WordManager() {
  const lists = useWordStore((s) => s.lists)
  const words = useWordStore((s) => s.words)
  const addWord = useWordStore((s) => s.addWord)
  const renameWord = useWordStore((s) => s.renameWord)
  const removeWord = useWordStore((s) => s.removeWord)
  const addList = useWordStore((s) => s.addList)
  const removeList = useWordStore((s) => s.removeList)

  const [selectedListId, setSelectedListId] = useState(lists[0]?.id ?? '')
  const [newWord, setNewWord] = useState('')
  const [newList, setNewList] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [error, setError] = useState('')

  const selectedList = lists.find((l) => l.id === selectedListId)

  const selectedWords = useMemo(() => {
    const byId = new Map(words.map((w) => [w.id, w]))
    return selectedList?.wordIds
      .map((id) => byId.get(id))
      .filter((w): w is NonNullable<typeof w> => w !== undefined) ?? []
  }, [words, selectedList])

  const handleAddWord = () => {
    if (!newWord.trim() || !selectedList) return
    const result = addWord(newWord, selectedList.id)
    if (result === null) {
      setError('Palavra inválida ou já existe nesta lista.')
    } else {
      setError('')
    }
    setNewWord('')
  }

  const handleAddList = () => {
    if (!newList.trim()) return
    const list = addList(newList)
    setSelectedListId(list.id)
    setNewList('')
  }

  const startEdit = (id: string, text: string) => {
    setEditingId(id)
    setEditText(text)
  }

  const saveEdit = (id: string) => {
    if (!renameWord(id, editText)) {
      setError('Palavra inválida.')
    } else {
      setError('')
    }
    setEditingId(null)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      {/* Listas */}
      <section className="rounded-2xl bg-surface p-5">
        <h2 className="mb-3 font-word text-2xl text-ink">Listas</h2>
        <div className="flex flex-wrap gap-2">
          {lists.map((list) => (
            <button
              key={list.id}
              type="button"
              onClick={() => setSelectedListId(list.id)}
              className={`min-h-[44px] rounded-xl px-4 py-2 font-bold ${
                list.id === selectedListId
                  ? 'bg-primary text-white'
                  : 'bg-surface-2 text-ink hover:bg-surface'
              }`}
            >
              {list.name}
              <span className="ml-2 text-sm opacity-70">
                ({list.wordIds.length})
              </span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <Input
            value={newList}
            onChange={(e) => setNewList(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddList()}
            placeholder="Nova lista..."
            aria-label="Nome da nova lista"
          />
          <Button variant="accent" onClick={handleAddList} className="mt-auto">
            + Criar lista
          </Button>
        </div>
      </section>

      {/* Palavras da lista selecionada */}
      <section className="rounded-2xl bg-surface p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-word text-2xl text-ink">
            Palavras: {selectedList?.name}
          </h2>
          {selectedList && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => removeList(selectedList.id)}
            >
              Excluir lista
            </Button>
          )}
        </div>

        <div className="mb-4 flex gap-2">
          <Input
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddWord()}
            placeholder="Nova palavra..."
            aria-label="Nova palavra"
          />
          <Button variant="secondary" onClick={handleAddWord} className="mt-auto">
            + Adicionar
          </Button>
        </div>

        {error && <p className="mb-2 text-sm text-error">{error}</p>}

        <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
          {selectedWords.map((word) => (
            <li
              key={word.id}
              className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-2"
            >
              {editingId === word.id ? (
                <div className="flex w-full items-center gap-2">
                  <Input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(word.id)}
                    aria-label={`Editar palavra ${word.text}`}
                  />
                  <Button size="sm" onClick={() => saveEdit(word.id)}>
                    Salvar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                    Cancelar
                  </Button>
                </div>
              ) : (
                <>
                  <span className="text-lg font-bold text-ink">{word.text}</span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => startEdit(word.id, word.text)}
                      aria-label={`Editar ${word.text}`}
                    >
                      ✏️
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => removeWord(word.id)}
                      aria-label={`Excluir ${word.text}`}
                    >
                      🗑️
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
          {selectedWords.length === 0 && (
            <li className="py-4 text-center text-ink-muted">
              Nenhuma palavra nesta lista ainda.
            </li>
          )}
        </ul>
        <p className="mt-2 text-sm text-ink-muted">
          {words.length} palavra{words.length === 1 ? '' : 's'} no total.
        </p>
      </section>
    </div>
  )
}

import { useState } from 'react'
import { useStudentStore } from '@/store/studentStore'
import { useRankingStore } from '@/store/rankingStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function StudentManager() {
  const students = useStudentStore((s) => s.students)
  const addStudent = useStudentStore((s) => s.addStudent)
  const renameStudent = useStudentStore((s) => s.renameStudent)
  const removeStudent = useStudentStore((s) => s.removeStudent)
  const ranking = useRankingStore((s) => s.ranking)

  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const bestScore = (id: string) =>
    ranking.find((e) => e.studentId === id)?.bestScore ?? null

  const handleAdd = () => {
    if (!newName.trim()) return
    addStudent(newName)
    setNewName('')
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <section className="rounded-2xl bg-surface p-5">
        <h2 className="mb-3 font-word text-2xl text-ink">Alunos</h2>
        <div className="mb-4 flex gap-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Nome do aluno"
            aria-label="Nome do novo aluno"
          />
          <Button variant="secondary" onClick={handleAdd} className="mt-auto">
            + Adicionar
          </Button>
        </div>

        <ul className="flex flex-col gap-2">
          {students.map((student) => {
            const score = bestScore(student.id)
            return (
              <li
                key={student.id}
                className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-2"
              >
                {editingId === student.id ? (
                  <div className="flex w-full items-center gap-2">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          renameStudent(student.id, editName)
                          setEditingId(null)
                        }
                      }}
                      aria-label={`Editar nome de ${student.name}`}
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        renameStudent(student.id, editName)
                        setEditingId(null)
                      }}
                    >
                      Salvar
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                      Cancelar
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-ink">{student.name}</span>
                      {score !== null && (
                        <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-bold text-accent">
                          Melhor: {score}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingId(student.id)
                          setEditName(student.name)
                        }}
                        aria-label={`Renomear ${student.name}`}
                      >
                        ✏️
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => removeStudent(student.id)}
                        aria-label={`Excluir ${student.name}`}
                      >
                        🗑️
                      </Button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
          {students.length === 0 && (
            <li className="py-4 text-center text-ink-muted">
              Nenhum aluno cadastrado.
            </li>
          )}
        </ul>
      </section>
    </div>
  )
}

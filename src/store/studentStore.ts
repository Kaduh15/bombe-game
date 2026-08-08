import { create } from 'zustand'
import { createId, readStorage, writeStorage } from '@/storage/localStorage'
import type { Student } from '@/core/types'

interface StudentState {
  students: Student[]
  addStudent: (name: string) => Student
  renameStudent: (id: string, name: string) => void
  removeStudent: (id: string) => void
}

function load(): Student[] {
  return readStorage<Student[]>('students', [])
}

function persist(students: Student[]) {
  writeStorage('students', students)
}

export const useStudentStore = create<StudentState>()((set) => ({
  students: load(),

  addStudent: (name) => {
    const student: Student = { id: createId(), name: name.trim() }
    set((state) => {
      const students = [...state.students, student]
      persist(students)
      return { students }
    })
    return student
  },

  renameStudent: (id, name) => {
    set((state) => {
      const students = state.students.map((s) =>
        s.id === id ? { ...s, name: name.trim() } : s,
      )
      persist(students)
      return { students }
    })
  },

  removeStudent: (id) => {
    set((state) => {
      const students = state.students.filter((s) => s.id !== id)
      persist(students)
      return { students }
    })
  },
}))

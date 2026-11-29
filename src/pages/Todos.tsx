import { Plus } from 'lucide-react'
import { useState } from 'react'
import type { TodoCategory } from '../data/types'
import { TaskCard } from '../components/TaskCard'
import { TodoSheet } from '../components/TodoSheet'
import { Button, Chip, ListTabs } from '../components/ui'
import { cx } from '../components/meta'
import { restoreTodo, toggleTodo, useHiddenTodos, useTodos, type TodoStatus } from '../lib/todo'
import { HiddenList } from '../components/HiddenList'

const CATEGORIES: TodoCategory[] = ['교통', '티켓', '서류', '준비물', '숙소', '기타']

const GROUPS: { title: string; statuses: TodoStatus[]; color?: string }[] = [
  { title: '마감 지났어요', statuses: ['overdue'], color: 'text-danger' },
  { title: '마감 임박', statuses: ['urgent'], color: 'text-danger' },
  { title: '지금 할 수 있어요', statuses: ['open'] },
  { title: '아직 안 열렸어요', statuses: ['waiting'], color: 'text-ink-2' },
  { title: '완료', statuses: ['done'], color: 'text-ok' },
]

export function Todos() {
  const todos = useTodos()
  const hiddenTodos = useHiddenTodos()
  const [adding, setAdding] = useState(false)
  const [category, setCategory] = useState<TodoCategory | 'all'>('all')
  const list = category === 'all' ? todos : todos.filter((t) => t.category === category)
  const usedCategories = CATEGORIES.filter((c) => todos.some((t) => t.category === c))

  return (
    <div className="mx-auto max-w-[560px]">
      <ListTabs current="todos" right={<Button variant="primary" size="sm" onClick={() => setAdding(true)}><Plus />추가</Button>} />

      {adding && <TodoSheet onClose={() => setAdding(false)} />}

      <div className="scrollbar-none -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-0.5">
        <Chip active={category === 'all'} onClick={() => setCategory('all')}>전체 {todos.length}</Chip>
        {usedCategories.map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c} {todos.filter((t) => t.category === c).length}</Chip>
        ))}
      </div>

      {GROUPS.map((g) => {
        const items = list.filter((t) => g.statuses.includes(t.status))
        if (!items.length) return null
        return (
          <section key={g.title}>
            <div className={cx('mx-1 mt-[22px] mb-2.5 flex items-center gap-2 text-[15px] font-bold', g.color)}>
              {g.title}
              <span className="grid h-[22px] min-w-[22px] place-items-center rounded-full bg-sunken px-1.5 text-xs font-bold text-ink-2">{items.length}</span>
            </div>
            <div className="grid gap-2.5">
              {items.map((t) => <TaskCard key={t.id} todo={t} onToggle={() => toggleTodo(t)} />)}
            </div>
          </section>
        )
      })}
      <HiddenList label="할 일" items={hiddenTodos} onRestore={restoreTodo} />
    </div>
  )
}

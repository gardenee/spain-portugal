import { useState } from 'react'
import type { TodoCategory } from '../data/types'
import { addTodo, deleteTodo, editTodo, type TodoView } from '../lib/todo'
import { Field, inputClass, Sheet } from './Sheet'
import { Button, Chip } from './ui'
import { PhotoStrip } from './PhotoStrip'

const CATEGORIES: TodoCategory[] = ['교통', '티켓', '서류', '준비물', '숙소', '기타']

export function TodoSheet({ todo, onClose }: { todo?: TodoView; onClose: () => void }) {
  const [title, setTitle] = useState(todo?.title ?? '')
  const [category, setCategory] = useState<TodoCategory>(todo?.category ?? '기타')
  const [openAt, setOpenAt] = useState(todo?.openAt ?? '')
  const [dueAt, setDueAt] = useState(todo?.dueAt ?? '')
  const [memo, setMemo] = useState(todo?.memo ?? '')

  const save = () => {
    if (!title.trim()) return
    if (todo) editTodo(todo.id, { title: title.trim(), category, openAt, dueAt, memo: memo.trim() })
    else {
      const id = addTodo({ title: title.trim(), category, openAt: openAt || undefined, dueAt: dueAt || undefined })
      if (memo.trim()) editTodo(id, { memo: memo.trim() })
    }
    onClose()
  }

  return (
    <Sheet
      title={todo ? '할 일 편집' : '할 일 추가'}
      onClose={onClose}
      onDelete={todo ? () => { deleteTodo(todo); onClose() } : undefined}
      footer={
        <>
          <Button variant="soft" onClick={onClose}>취소</Button>
          <Button variant="dark" onClick={save}>{todo ? '저장' : '추가'}</Button>
        </>
      }
    >
      <Field label="할 일">
        <input autoFocus={!todo} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="몬세라트 산악열차 예매" className={inputClass} />
      </Field>
      <div className="scrollbar-none -mx-5 flex gap-1.5 overflow-x-auto px-5">
        {CATEGORIES.map((c) => <Chip key={c} active={category === c} onClick={() => setCategory(c)} className="h-[30px] px-3 text-xs">{c}</Chip>)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="언제부터 가능"><input type="date" value={openAt} onChange={(e) => setOpenAt(e.target.value)} className={inputClass} /></Field>
        <Field label="언제까지"><input type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className={inputClass} /></Field>
      </div>
      {todo?.note && <p className="rounded-sm bg-sunken px-3 py-2.5 text-[13px] leading-relaxed text-ink-2">{todo.note}</p>}
      <Field label="메모">
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={3} placeholder="예매한 사이트, 가격, 확인한 내용" className={`${inputClass} resize-none font-normal leading-relaxed`} />
      </Field>
      {todo && <PhotoStrip owner={`todo:${todo.id}`} compact />}
    </Sheet>
  )
}

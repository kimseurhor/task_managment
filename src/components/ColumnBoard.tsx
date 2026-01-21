import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Trash2, GripHorizontal } from 'lucide-react'
import { useState } from 'react'
import { createTask, deleteColumn } from '@/lib/kanban-server'
import { toast } from 'sonner'
import { TaskCard } from './TaskCard'

interface Task {
  id: number
  columnId: number
  title: string
  description?: string | null
  order: number
}

interface Column {
  id: number
  boardId: number
  title: string
  order: number
  tasks: Task[]
}

interface ColumnProps {
  column: Column
  onTaskAdded: () => void
  onTaskDeleted: () => void
  onColumnDeleted: () => void
}

export function ColumnBoard({ column, onTaskAdded, onTaskDeleted, onColumnDeleted }: ColumnProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [isAddingTask, setIsAddingTask] = useState(false)

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) {
      toast.error('Task title is required')
      return
    }

    try {
      const result = await createTask({ columnId: column.id, title: newTaskTitle.trim() } as any)
      if (result.success) {
        toast.success('Task created')
        setNewTaskTitle('')
        setIsAddingTask(false)
        onTaskAdded()
      } else {
        toast.error('Failed to create task: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      toast.error('Error creating task: ' + String(error))
    }
  }

  const handleDeleteColumn = async () => {
    if (column.tasks.length > 0) {
      toast.error('Cannot delete column with tasks. Move or delete tasks first.')
      return
    }

    try {
      const result = await deleteColumn({ columnId: column.id } as any)
      if (result.success) {
        toast.success('Column deleted')
        onColumnDeleted()
      } else {
        toast.error('Failed to delete column: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      toast.error('Error deleting column: ' + String(error))
    }
  }

  return (
    <div className="shrink-0 w-80">
      <Card className="h-full flex flex-col bg-gray-50">
        <CardHeader className="pb-3 border-b flex-row items-center justify-between space-y-0 px-4 py-3">
          <div className="flex items-center gap-2 flex-1">
            <GripHorizontal size={18} className="text-gray-400 cursor-grab" />
            <CardTitle className="text-base">{column.title}</CardTitle>
          </div>
          <button
            onClick={handleDeleteColumn}
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Delete column"
          >
            <Trash2 size={16} />
          </button>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="space-y-2">
            {column.tasks && column.tasks.length > 0 ? (
              column.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={onTaskDeleted}
                />
              ))
            ) : (
              <div className="text-center py-8 text-gray-400 text-sm">No tasks yet</div>
            )}
          </div>

          <div className="pt-2 border-t mt-4">
            {isAddingTask ? (
              <div className="space-y-2">
                <Input
                  placeholder="Task title..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') handleAddTask()
                  }}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddTask} className="flex-1">
                    Add
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setIsAddingTask(false)
                      setNewTaskTitle('')
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={() => setIsAddingTask(true)}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Plus size={16} className="mr-2" />
                Add Task
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

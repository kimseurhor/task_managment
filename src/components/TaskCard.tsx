import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { deleteTask, updateTask } from '@/lib/kanban-server'
import { toast } from 'sonner'

interface Task {
  id: number
  columnId: number
  title: string
  description?: string | null
  order: number
}

interface TaskCardProps {
  task: Task
  onDelete: (id: number) => void
}

export function TaskCard({ task, onDelete }: TaskCardProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')

  const handleDelete = async () => {
    try {
      const result = await deleteTask({ taskId: task.id } as any)
      if (result.success) {
        toast.success('Task deleted')
        onDelete(task.id)
      } else {
        toast.error('Failed to delete task: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      toast.error('Error deleting task: ' + String(error))
    }
  }

  const handleUpdate = async () => {
    try {
      const result = await updateTask({
        taskId: task.id,
        title: title.trim(),
        description: description.trim() || undefined,
      } as any)
      if (result.success) {
        toast.success('Task updated')
        setOpen(false)
        window.location.reload()
      } else {
        toast.error('Failed to update task: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      toast.error('Error updating task: ' + String(error))
    }
  }

  return (
    <>
      <Card
        className="mb-2 cursor-grab active:cursor-grabbing bg-white hover:shadow-md transition-shadow"
        draggable
        onDragStart={(e) => {
          e.dataTransfer?.setData('taskId', String(task.id))
          e.dataTransfer?.setData('sourceColumnId', String(task.columnId))
        }}
      >
        <CardContent className="p-3">
          <div className="flex justify-between items-start gap-2">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <div className="flex-1 cursor-pointer">
                  <p className="font-medium text-sm text-gray-900">{task.title}</p>
                  {task.description && (
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                </div>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Task</DialogTitle>
                  <DialogDescription>Update task details</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Task title"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Task description"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleUpdate} className="flex-1">
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <button
              onClick={handleDelete}
              className="text-gray-400 hover:text-red-500 transition-colors"
              title="Delete task"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </CardContent>
      </Card>
    </>
  )
}

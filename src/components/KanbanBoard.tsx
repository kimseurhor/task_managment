import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, RefreshCw } from 'lucide-react'
import { getBoardById, createColumn } from '@/lib/kanban-server'
import { toast } from 'sonner'
import { ColumnBoard } from './ColumnBoard'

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

interface Board {
  id: number
  title: string
  description?: string | null
  columns: Column[]
}

interface KanbanBoardProps {
  boardId?: number
  board?: Board
}

export function KanbanBoard({ boardId = 1, board: initialBoard }: KanbanBoardProps) {
  const [board, setBoard] = useState<Board | null>(initialBoard || null)
  const [loading, setLoading] = useState(!initialBoard)
  const [isAddingColumn, setIsAddingColumn] = useState(false)
  const [newColumnTitle, setNewColumnTitle] = useState('')

  const loadBoard = async () => {
    setLoading(true)
    try {
      const result = await getBoardById({ boardId } as any)
      if (result.success) {
        setBoard(result.data || null)
      } else {
        toast.error('Failed to load board: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      toast.error('Error loading board: ' + String(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!initialBoard) {
      loadBoard()
    }
  }, [boardId, initialBoard])

  const handleAddColumn = async () => {
    if (!newColumnTitle.trim()) {
      toast.error('Column title is required')
      return
    }

    try {
      const result = await createColumn({ boardId, title: newColumnTitle.trim() } as any)
      if (result.success) {
        toast.success('Column created')
        setNewColumnTitle('')
        setIsAddingColumn(false)
        await loadBoard()
      } else {
        toast.error('Failed to create column: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      toast.error('Error creating column: ' + String(error))
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <RefreshCw className="animate-spin" size={32} />
      </div>
    )
  }

  if (!board) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-gray-500 mb-4">No board found</p>
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <div className="border-b p-6">
        <h1 className="text-3xl font-bold text-gray-900">{board.title}</h1>
        {board.description && <p className="text-gray-600 mt-2">{board.description}</p>}
      </div>

      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-4 p-6 min-w-min">
          {board.columns && board.columns.length > 0 ? (
            board.columns.map((column) => (
              <ColumnBoard
                key={column.id}
                column={column}
                onTaskAdded={loadBoard}
                onTaskDeleted={loadBoard}
                onColumnDeleted={loadBoard}
              />
            ))
          ) : (
            <div className="text-center py-8 text-gray-400">No columns yet</div>
          )}

          <div className="shrink-0 w-80">
            {isAddingColumn ? (
              <div className="space-y-2 p-4 bg-gray-50 rounded-lg border">
                <Input
                  placeholder="Column title..."
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') handleAddColumn()
                  }}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddColumn} className="flex-1">
                    Create
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setIsAddingColumn(false)
                      setNewColumnTitle('')
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={() => setIsAddingColumn(true)}
                variant="outline"
                className="w-full h-full flex items-center justify-center"
              >
                <Plus size={20} className="mr-2" />
                Add Column
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

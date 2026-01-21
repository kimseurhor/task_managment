import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { KanbanBoard } from '@/components/KanbanBoard'
import {
  getBoardsDemo,
  createBoardDemo,
  deleteBoardDemo,
} from '@/lib/kanban-demo-server'
import { toast } from 'sonner'

export const Route = createFileRoute('/versont/')({
  component: DemoPage,
})

function DemoPage() {
  const [boards, setBoards] = useState<any[]>([])
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null)
  const [isCreatingBoard, setIsCreatingBoard] = useState(false)
  const [newBoardTitle, setNewBoardTitle] = useState('')

  const loadBoards = async () => {
    try {
      console.log('Loading boards...')
      const result = await getBoardsDemo()
      console.log('Boards loaded:', result)
      setBoards(result as any[])
      if (result.length > 0 && !selectedBoardId) {
        setSelectedBoardId(result[0].id)
      }
    } catch (error) {
      console.error('Error loading boards:', error)

    }
  }

  // Load boards on mount
  if (boards.length === 0) {
    loadBoards()
  }

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) {

      return
    }

    try {
      console.log('Creating board with title:', newBoardTitle.trim())
      const result = await createBoardDemo({ title: newBoardTitle.trim() } as any)
      console.log('createBoard result:', result)

      setNewBoardTitle('')
      setIsCreatingBoard(false)
      await loadBoards()
      if (result) {
        setSelectedBoardId((result as any).id)
      }
    } catch (error) {
      console.error('Error creating board:', error)

    }
  }

  const handleDeleteBoard = async (boardId: number) => {
    try {
      await deleteBoardDemo({ boardId } as any)
      toast.success('Board deleted')
      await loadBoards()
      if (selectedBoardId === boardId) {
        setSelectedBoardId(null)
      }
    } catch (error) {
      console.error('Error deleting board:', error)
      toast.error('Error deleting board')
    }
  }

  if (!selectedBoardId) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <h1 className="text-3xl font-bold">No Boards Found</h1>
        <p className="text-gray-600">Create your first board to get started</p>
        {isCreatingBoard ? (
          <div className="flex gap-2">
            <Input
              placeholder="Board title..."
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleCreateBoard()
              }}
            />
            <Button onClick={handleCreateBoard}>Create</Button>
            <Button variant="outline" onClick={() => setIsCreatingBoard(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button onClick={() => setIsCreatingBoard(true)}>
            <Plus className="mr-2" size={18} />
            Create Board
          </Button>
        )}
      </div>
    )
  }

  const board = boards.find((b) => b.id === selectedBoardId)

  return (
    <div className="h-screen flex flex-col">
      <div className="border-b bg-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">{board?.title}</h1>
          <div className="flex gap-2">
            {boards.map((b) => (
              <Button
                key={b.id}
                variant={b.id === selectedBoardId ? 'default' : 'outline'}
                onClick={() => setSelectedBoardId(b.id)}
                className="text-sm"
              >
                {b.title}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          {isCreatingBoard ? (
            <>
              <Input
                placeholder="New board title..."
                value={newBoardTitle}
                onChange={(e) => setNewBoardTitle(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleCreateBoard()
                }}
                className="w-40"
              />
              <Button onClick={handleCreateBoard} size="sm">
                Create
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingBoard(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setIsCreatingBoard(true)}
              size="sm"
              variant="outline"
            >
              <Plus size={16} className="mr-1" />
              New Board
            </Button>
          )}
          <Button
            onClick={() => handleDeleteBoard(selectedBoardId)}
            size="sm"
            variant="destructive"
          >
            Delete
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {board && (
          <KanbanBoard board={board} />
        )}
      </div>
    </div>
  )
}

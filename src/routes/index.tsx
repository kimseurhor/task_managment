import { createFileRoute } from '@tanstack/react-router'
import { KanbanBoard } from '@/components/KanbanBoard'
import { getBoards, createBoard } from '@/lib/kanban-server'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const [boards, setBoards] = useState<any[]>([])
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null)
  const [isCreatingBoard, setIsCreatingBoard] = useState(false)
  const [newBoardTitle, setNewBoardTitle] = useState('')

  useEffect(() => {
    loadBoards()
  }, [])

  const loadBoards = async () => {
    try {
      console.log('Loading boards...')
      const result = await getBoards()
      console.log('getBoards result:', result)
      if (result.success && result.data) {
        setBoards(result.data)
        if (result.data.length > 0 && !selectedBoardId) {
          setSelectedBoardId(result.data[0].id)
        }
      } else {
        toast.error('Failed to load boards')
      }
    } catch (error) {
      console.error('Error loading boards:', error)
      toast.error('Error loading boards: ' + String(error))
    }
  }

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) {
      toast.error('Board title is required')
      return
    }

    try {
      console.log('Creating board with title:', newBoardTitle.trim())
      const result = await createBoard({ title: newBoardTitle.trim() } as any)
      console.log('createBoard result:', result)
      toast.success('Board created')
      setNewBoardTitle('')
      setIsCreatingBoard(false)
      await loadBoards()
    } catch (error) {
      console.error('Error creating board:', error)
      toast.error('Error creating board: ' + String(error))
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

  return (
    <div className="flex">
      <div className="w-48 border-r bg-gray-50 p-4 flex flex-col gap-4">
        <h2 className="font-bold text-lg">Boards</h2>
        <div className="space-y-2">
          {boards.map((board) => (
            <button
              key={board.id}
              onClick={() => setSelectedBoardId(board.id)}
              className={`w-full text-left p-2 rounded transition-colors ${
                selectedBoardId === board.id
                  ? 'bg-slate-900 text-white'
                  : 'hover:bg-gray-200'
              }`}
            >
              {board.title}
            </button>
          ))}
        </div>
        {isCreatingBoard ? (
          <div className="space-y-2">
            <Input
              placeholder="Board title..."
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleCreateBoard()
              }}
            />
            <Button onClick={handleCreateBoard} className="w-full">
              Create
            </Button>
            <Button
              onClick={() => setIsCreatingBoard(false)}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={() => setIsCreatingBoard(true)}
            className="w-full"
          >
            <Plus size={16} className="mr-2" />
            New Board
          </Button>
        )}
      </div>

      <div className="flex-1">
        <KanbanBoard boardId={selectedBoardId} />
      </div>
    </div>
  )
}


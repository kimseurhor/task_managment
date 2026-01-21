import { createServerFn } from '@tanstack/react-start'

// In-memory storage for demo
const boards: Record<number, any> = {}
const columns: Record<number, any> = {}
const tasks: Record<number, any> = {}
let boardId = 1
let columnId = 1
let taskId = 1

export const getBoardsDemo = createServerFn({
  method: 'GET',
})
  .handler(async () => {
    console.log('[DEMO] getBoards called')
    const result = Object.values(boards).map((board) => ({
      ...board,
      columns: Object.values(columns)
        .filter((col) => col.boardId === board.id)
        .map((col) => ({
          ...col,
          tasks: Object.values(tasks).filter((t) => t.columnId === col.id),
        }))
        .sort((a, b) => a.order - b.order),
    }))
    console.log('[DEMO] boards found:', result.length)
    return result
  })

export const createBoardDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { title: string; description?: string }) => data)
  .handler(async ({ data: { title, description } }) => {
    console.log('[DEMO] createBoard called with:', { title, description })
    const newId = boardId++
    const newBoard = {
      id: newId,
      title,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    boards[newId] = newBoard

    // Create default columns
    for (let i = 0; i < 3; i++) {
      const colId = columnId++
      const columnTitles = ['To Do', 'In Progress', 'Done']
      columns[colId] = {
        id: colId,
        boardId: newId,
        title: columnTitles[i],
        order: i,
        createdAt: new Date().toISOString(),
      }
    }

    console.log('[DEMO] board created:', newId)
    return newBoard
  })

export const deleteBoardDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { boardId: number }) => data)
  .handler(async ({ data: { boardId } }) => {
    delete boards[boardId]
    Object.values(columns)
      .filter((c) => c.boardId === boardId)
      .forEach((c) => delete columns[c.id])
    return true
  })

export const createColumnDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { boardId: number; title: string }) => data)
  .handler(async ({ data: { boardId, title } }) => {
    const maxOrder =
      Math.max(
        ...Object.values(columns)
          .filter((c) => c.boardId === boardId)
          .map((c) => c.order),
        -1
      ) + 1

    const newId = columnId++
    const newColumn = {
      id: newId,
      boardId,
      title,
      order: maxOrder,
      createdAt: new Date().toISOString(),
    }
    columns[newId] = newColumn
    return newColumn
  })

export const updateColumnDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { columnId: number; title: string }) => data)
  .handler(async ({ data: { columnId, title } }) => {
    const col = columns[columnId]
    if (col) {
      col.title = title
    }
    return col
  })

export const deleteColumnDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { columnId: number }) => data)
  .handler(async ({ data: { columnId } }) => {
    delete columns[columnId]
    return true
  })

export const reorderColumnsDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { columnOrders: Array<{ id: number; order: number }> }) => data)
  .handler(async ({ data: { columnOrders } }) => {
    for (const { id, order } of columnOrders) {
      if (columns[id]) {
        columns[id].order = order
      }
    }
    return true
  })

export const createTaskDemo = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (data: { columnId: number; title: string; description?: string }) => data
  )
  .handler(async ({ data: { columnId, title, description } }) => {
    const maxOrder =
      Math.max(
        ...Object.values(tasks)
          .filter((t) => t.columnId === columnId)
          .map((t) => t.order),
        -1
      ) + 1

    const newId = taskId++
    const newTask = {
      id: newId,
      columnId,
      title,
      description,
      order: maxOrder,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    tasks[newId] = newTask
    return newTask
  })

export const updateTaskDemo = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (data: {
      taskId: number
      title?: string
      description?: string
      columnId?: number
    }) => data
  )
  .handler(async ({ data: { taskId, title, description, columnId } }) => {
    const task = tasks[taskId]
    if (task) {
      if (title) task.title = title
      if (description !== undefined) task.description = description
      if (columnId) task.columnId = columnId
      task.updatedAt = new Date().toISOString()
    }
    return task
  })

export const deleteTaskDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { taskId: number }) => data)
  .handler(async ({ data: { taskId } }) => {
    delete tasks[taskId]
    return true
  })

export const moveTaskDemo = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (data: { taskId: number; targetColumnId: number; targetOrder: number }) => data
  )
  .handler(async ({ data: { taskId, targetColumnId, targetOrder } }) => {
    const task = tasks[taskId]
    if (task) {
      task.columnId = targetColumnId
      task.order = targetOrder
    }
    return task
  })

export const reorderTasksDemo = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { taskOrders: Array<{ id: number; order: number }> }) => data)
  .handler(async ({ data: { taskOrders } }) => {
    for (const { id, order } of taskOrders) {
      if (tasks[id]) {
        tasks[id].order = order
      }
    }
    return true
  })

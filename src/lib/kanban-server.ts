import { createServerFn } from '@tanstack/react-start'
import { db } from '@/db'
import { boards, columns, tasks } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'

// Helper to convert dates to ISO strings
function serializeData(data: any): any {
  if (Array.isArray(data)) {
    return data.map(serializeData)
  }
  if (data === null || data === undefined) {
    return data
  }
  if (data instanceof Date) {
    return data.toISOString()
  }
  if (typeof data === 'object') {
    const result: Record<string, any> = {}
    for (const key in data) {
      result[key] = serializeData(data[key])
    }
    return result
  }
  return data
}

// ===== Board Operations =====
export const getBoards = createServerFn({
  method: 'GET',
})
  .handler(async () => {
    console.log('[SERVER] getBoards called')
    const data = await db.query.boards.findMany({
      with: {
        columns: {
          with: {
            tasks: {
              orderBy: (t) => t.order,
            },
          },
          orderBy: (c) => c.order,
        },
      },
      orderBy: desc(boards.createdAt),
    })
    console.log('[SERVER] boards found:', data.length)
    return data.map((board) => ({
      id: board.id,
      title: board.title,
      description: board.description,
      createdAt: board.createdAt?.toISOString() ?? null,
      updatedAt: board.updatedAt?.toISOString() ?? null,
      columns: board.columns.map((col) => ({
        id: col.id,
        boardId: col.boardId,
        title: col.title,
        order: col.order,
        createdAt: col.createdAt?.toISOString() ?? null,
        tasks: col.tasks.map((task) => ({
          id: task.id,
          columnId: task.columnId,
          title: task.title,
          description: task.description,
          order: task.order,
          createdAt: task.createdAt?.toISOString() ?? null,
          updatedAt: task.updatedAt?.toISOString() ?? null,
        })),
      })),
    }))
  })

export const getBoardById = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { boardId: number }) => data)
  .handler(async ({ data: { boardId } }) => {
    const data = await db.query.boards.findFirst({
      where: eq(boards.id, boardId),
      with: {
        columns: {
          with: {
            tasks: {
              orderBy: (t) => t.order,
            },
          },
          orderBy: (c) => c.order,
        },
      },
    })
    return data
      ? {
          id: data.id,
          title: data.title,
          description: data.description,
          createdAt: data.createdAt?.toISOString() ?? null,
          updatedAt: data.updatedAt?.toISOString() ?? null,
          columns: data.columns.map((col) => ({
            id: col.id,
            boardId: col.boardId,
            title: col.title,
            order: col.order,
            createdAt: col.createdAt?.toISOString() ?? null,
            tasks: col.tasks.map((task) => ({
              id: task.id,
              columnId: task.columnId,
              title: task.title,
              description: task.description,
              order: task.order,
              createdAt: task.createdAt?.toISOString() ?? null,
              updatedAt: task.updatedAt?.toISOString() ?? null,
            })),
          })),
        }
      : null
  })

export const createBoard = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { title: string; description?: string }) => data)
  .handler(async ({ data: { title, description } }) => {
    console.log('[SERVER] createBoard called with:', { title, description })
    const [newBoard] = await db
      .insert(boards)
      .values({
        title,
        description,
      })
      .returning()

    // Create default columns
    await db.insert(columns).values([
      { boardId: newBoard.id, title: 'To Do', order: 0 },
      { boardId: newBoard.id, title: 'In Progress', order: 1 },
      { boardId: newBoard.id, title: 'Done', order: 2 },
    ])

    console.log('[SERVER] board created:', newBoard.id)
    return {
      id: newBoard.id,
      title: newBoard.title,
      description: newBoard.description,
      createdAt: newBoard.createdAt?.toISOString() ?? null,
      updatedAt: newBoard.updatedAt?.toISOString() ?? null,
    }
  })

export const deleteBoard = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { boardId: number }) => data)
  .handler(async ({ data: { boardId } }) => {
    await db.delete(boards).where(eq(boards.id, boardId))
    return true
  })

// ===== Column Operations =====
export const createColumn = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { boardId: number; title: string }) => data)
  .handler(async ({ data: { boardId, title } }) => {
    const maxOrder = await db.query.columns.findFirst({
      where: eq(columns.boardId, boardId),
      orderBy: desc(columns.order),
    })

    const [newColumn] = await db
      .insert(columns)
      .values({
        boardId,
        title,
        order: (maxOrder?.order ?? -1) + 1,
      })
      .returning()

    return {
      id: newColumn.id,
      boardId: newColumn.boardId,
      title: newColumn.title,
      order: newColumn.order,
      createdAt: newColumn.createdAt?.toISOString() ?? null,
    }
  })

export const updateColumn = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { columnId: number; title: string }) => data)
  .handler(async ({ data: { columnId, title } }) => {
    const [updated] = await db
      .update(columns)
      .set({ title })
      .where(eq(columns.id, columnId))
      .returning()

    return {
      id: updated.id,
      boardId: updated.boardId,
      title: updated.title,
      order: updated.order,
      createdAt: updated.createdAt?.toISOString() ?? null,
    }
  })

export const deleteColumn = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { columnId: number }) => data)
  .handler(async ({ data: { columnId } }) => {
    await db.delete(columns).where(eq(columns.id, columnId))
    return true
  })

export const reorderColumns = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { columnOrders: Array<{ id: number; order: number }> }) => data)
  .handler(async ({ data: { columnOrders } }) => {
    for (const { id, order } of columnOrders) {
      await db.update(columns).set({ order }).where(eq(columns.id, id))
    }
    return true
  })

// ===== Task Operations =====
export const createTask = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (data: { columnId: number; title: string; description?: string }) => data
  )
  .handler(async ({ data: { columnId, title, description } }) => {
    const maxOrder = await db.query.tasks.findFirst({
      where: eq(tasks.columnId, columnId),
      orderBy: desc(tasks.order),
    })

    const [newTask] = await db
      .insert(tasks)
      .values({
        columnId,
        title,
        description,
        order: (maxOrder?.order ?? -1) + 1,
      })
      .returning()

    return {
      id: newTask.id,
      columnId: newTask.columnId,
      title: newTask.title,
      description: newTask.description,
      order: newTask.order,
      createdAt: newTask.createdAt?.toISOString() ?? null,
      updatedAt: newTask.updatedAt?.toISOString() ?? null,
    }
  })

export const updateTask = createServerFn({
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
    const updateData: Record<string, any> = { updatedAt: new Date() }
    if (title) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (columnId) updateData.columnId = columnId

    const [updated] = await db
      .update(tasks)
      .set(updateData)
      .where(eq(tasks.id, taskId))
      .returning()

    return {
      id: updated.id,
      columnId: updated.columnId,
      title: updated.title,
      description: updated.description,
      order: updated.order,
      createdAt: updated.createdAt?.toISOString() ?? null,
      updatedAt: updated.updatedAt?.toISOString() ?? null,
    }
  })

export const deleteTask = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { taskId: number }) => data)
  .handler(async ({ data: { taskId } }) => {
    await db.delete(tasks).where(eq(tasks.id, taskId))
    return true
  })

export const moveTask = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (data: { taskId: number; targetColumnId: number; targetOrder: number }) => data
  )
  .handler(async ({ data: { taskId, targetColumnId, targetOrder } }) => {
    const [updated] = await db
      .update(tasks)
      .set({
        columnId: targetColumnId,
        order: targetOrder,
      })
      .where(eq(tasks.id, taskId))
      .returning()

    return {
      id: updated.id,
      columnId: updated.columnId,
      title: updated.title,
      description: updated.description,
      order: updated.order,
      createdAt: updated.createdAt?.toISOString() ?? null,
      updatedAt: updated.updatedAt?.toISOString() ?? null,
    }
  })

export const reorderTasks = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { taskOrders: Array<{ id: number; order: number }> }) => data)
  .handler(async ({ data: { taskOrders } }) => {
    for (const { id, order } of taskOrders) {
      await db.update(tasks).set({ order }).where(eq(tasks.id, id))
    }
    return true
  })

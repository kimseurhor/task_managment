import { pgTable, serial, text, timestamp, integer, varchar } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

export const boards = pgTable('boards', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text(),
  createdAt: timestamp('created_at').defaultNow(),
})

export const boardsRelations = relations(boards, ({ many }) => ({
  columns: many(columns),
}))

export const columns = pgTable('columns', {
  id: serial().primaryKey(),
  boardId: integer('board_id').notNull().references(() => boards.id, { onDelete: 'cascade' }),
  title: text().notNull(),
  order: integer().notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
})

export const columnsRelations = relations(columns, ({ one, many }) => ({
  board: one(boards, {
    fields: [columns.boardId],
    references: [boards.id],
  }),
  tasks: many(tasks),
}))

export const tasks = pgTable('tasks', {
  id: serial().primaryKey(),
  columnId: integer('column_id').notNull().references(() => columns.id, { onDelete: 'cascade' }),
  title: text().notNull(),
  description: text(),
  order: integer().notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const tasksRelations = relations(tasks, ({ one }) => ({
  column: one(columns, {
    fields: [tasks.columnId],
    references: [columns.id],
  }),
}))

export const todos = pgTable('todos', {
  id: serial().primaryKey(),
  title: text().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

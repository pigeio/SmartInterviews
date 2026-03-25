import { Request, Response } from 'express';
import { run, all, get } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    let { status, priority, search, page = '1', limit = '10', sortBy = 'created_at', order = 'desc' } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    let query = `SELECT * FROM tasks WHERE user_id = ?`;
    let params: any[] = [userId];

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }
    if (priority) {
      query += ` AND priority = ?`;
      params.push(priority);
    }
    if (search) {
      query += ` AND title LIKE ?`;
      params.push(`%${search}%`);
    }

    // Safely inject sortBy/order
    const allowedSortColumns = ['created_at', 'priority', 'status', 'title'];
    const safeSortBy = allowedSortColumns.includes(sortBy as string) ? sortBy : 'created_at';
    const safeOrder = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${safeSortBy} ${safeOrder} LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const tasks = await all(query, params);
    
    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM tasks WHERE user_id = ?`;
    let countParams: any[] = [userId];
    if (status) { countQuery += ` AND status = ?`; countParams.push(status); }
    if (priority) { countQuery += ` AND priority = ?`; countParams.push(priority); }
    if (search) { countQuery += ` AND title LIKE ?`; countParams.push(`%${search}%`); }

    const countResult = await get(countQuery, countParams);

    res.json({
      tasks,
      total: countResult.total,
      page: Number(page),
      pages: Math.ceil(countResult.total / Number(limit))
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, status, priority } = req.body;
    const userId = req.user?.id;

    if (!title) {
      res.status(400).json({ message: 'Title is required' });
      return;
    }

    const result = await run(
      `INSERT INTO tasks (title, description, status, priority, user_id) VALUES (?, ?, ?, ?, ?)`,
      [title, description || '', status || 'pending', priority || 'medium', userId]
    );

    const newTask = await get(`SELECT * FROM tasks WHERE id = ?`, [result.id]);
    res.status(201).json(newTask);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, status, priority } = req.body;
    const userId = req.user?.id;

    const task = await get(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`, [id, userId]);
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    const newTitle = title !== undefined ? title : task.title;
    const newDescription = description !== undefined ? description : task.description;
    const newStatus = status !== undefined ? status : task.status;
    const newPriority = priority !== undefined ? priority : task.priority;

    await run(
      `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ? WHERE id = ?`,
      [newTitle, newDescription, newStatus, newPriority, id]
    );

    const updatedTask = await get(`SELECT * FROM tasks WHERE id = ?`, [id]);
    res.json(updatedTask);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const task = await get(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`, [id, userId]);
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    await run(`DELETE FROM tasks WHERE id = ?`, [id]);
    res.json({ message: 'Task removed' });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

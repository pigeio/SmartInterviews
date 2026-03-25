import { Response } from 'express';
import { get } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const getAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    const result = await get(`
      SELECT 
        COUNT(*) as totalTasks,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completedTasks,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingTasks,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as inProgressTasks
      FROM tasks 
      WHERE user_id = ?
    `, [userId]);

    const total = result.totalTasks || 0;
    const completed = result.completedTasks || 0;
    const pending = result.pendingTasks || 0;
    const inProgress = result.inProgressTasks || 0;

    const completionPercentage = total > 0 ? ((completed / total) * 100).toFixed(2) : '0.00';

    res.json({
      totalTasks: total,
      completedTasks: completed,
      pendingTasks: pending,
      inProgressTasks: inProgress,
      completionPercentage: parseFloat(completionPercentage)
    });

  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

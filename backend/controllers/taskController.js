import mongoose from 'mongoose';
import Task from '../models/Task.js';

const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High'];

/**
 * Escapes special regex characters so search text like "C++" or "(test)"
 * is matched literally instead of crashing MongoDB's regex engine.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates and converts an optional deadline input into a Date or null.
 * Returns { error } when the input is not a valid date.
 */
function parseDeadline(value) {
  if (value === undefined) return { value: undefined };
  if (value === null || value === '') return { value: null };

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return { error: 'Deadline must be a valid date' };
  }

  return { value: parsedDate };
}

/**
 * @desc    Get all tasks with optional search, status/priority filters, and sorting
 * @route   GET /api/tasks
 */
export async function getTasks(req, res, next) {
  try {
    for (const name of ['search', 'status', 'priority', 'sort']) {
      if (req.query[name] !== undefined && typeof req.query[name] !== 'string') {
        res.status(400);
        throw new Error(`Query parameter "${name}" must be a single string`);
      }
    }

    const { search, status, priority, sort = 'newest' } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    if (status && status !== 'All') {
      if (!VALID_STATUSES.includes(status)) {
        res.status(400);
        throw new Error(`Invalid status filter. Use: ${VALID_STATUSES.join(', ')}`);
      }
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      if (!VALID_PRIORITIES.includes(priority)) {
        res.status(400);
        throw new Error(`Invalid priority filter. Use: ${VALID_PRIORITIES.join(', ')}`);
      }
      filter.priority = priority;
    }

    // Priority sort uses an aggregation pipeline so High > Medium > Low (not alphabetical!)
    if (sort === 'priority') {
      const tasks = await Task.aggregate([
        { $match: filter },
        {
          $addFields: {
            priorityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 1 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 3 },
                ],
                default: 4,
              },
            },
          },
        },
        { $sort: { priorityRank: 1, createdAt: -1 } },
        { $project: { priorityRank: 0 } },
      ]);

      return res.status(200).json({
        success: true,
        count: tasks.length,
        data: tasks,
      });
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      deadline: { deadline: 1, createdAt: -1 },
    };

    const tasks = await Task.find(filter).sort(sortOptions[sort] || sortOptions.newest);

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get dashboard summary statistics for all tasks
 * @route   GET /api/tasks/stats
 */
export async function getTaskStats(req, res, next) {
  try {
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const [total, pending, inProgress, completed, high, medium, low, overdue] =
      await Promise.all([
        Task.countDocuments(),
        Task.countDocuments({ status: 'Pending' }),
        Task.countDocuments({ status: 'In Progress' }),
        Task.countDocuments({ status: 'Completed' }),
        Task.countDocuments({ priority: 'High' }),
        Task.countDocuments({ priority: 'Medium' }),
        Task.countDocuments({ priority: 'Low' }),
        Task.countDocuments({
          status: { $ne: 'Completed' },
          deadline: { $ne: null, $lt: startOfToday },
        }),
      ]);

    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        inProgress,
        completed,
        overdue,
        completionRate,
        byPriority: {
          High: high,
          Medium: medium,
          Low: low,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get a single task by ID
 * @route   GET /api/tasks/:id
 */
export async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid task ID format');
    }

    const task = await Task.findById(id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
export async function createTask(req, res, next) {
  try {
    const { title, description, priority, status, deadline } = req.body || {};

    if (!title || !String(title).trim()) {
      res.status(400);
      throw new Error('Task title is required');
    }

    const parsedDeadline = parseDeadline(deadline);
    if (parsedDeadline.error) {
      res.status(400);
      throw new Error(parsedDeadline.error);
    }

    const task = await Task.create({
      title,
      ...(description !== undefined && { description }),
      ...(priority !== undefined && { priority }),
      ...(status !== undefined && { status }),
      ...(parsedDeadline.value !== undefined && { deadline: parsedDeadline.value }),
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 */
export async function updateTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid task ID format');
    }

    const { title, description, priority, status, deadline } = req.body || {};
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;

    if (deadline !== undefined) {
      const parsedDeadline = parseDeadline(deadline);
      if (parsedDeadline.error) {
        res.status(400);
        throw new Error(parsedDeadline.error);
      }
      updates.deadline = parsedDeadline.value;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error('Please provide at least one field to update');
    }

    const task = await Task.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 */
export async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid task ID format');
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: task._id },
    });
  } catch (error) {
    next(error);
  }
}

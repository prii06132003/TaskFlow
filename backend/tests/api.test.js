import test from 'node:test';
import assert from 'node:assert/strict';
import Task from '../models/Task.js';
import taskRoutes from '../routes/taskRoutes.js';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { notFound, errorHandler } from '../middleware/errorMiddleware.js';

/** Minimal mock response helper for testing Express handlers without starting a port. */
function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

/** Runs an Express controller and captures any error forwarded to next(err). */
async function invokeController(handler, req) {
  const res = createMockRes();
  let capturedError = null;
  await handler(req, res, (err) => {
    capturedError = err;
  });
  return { res, error: capturedError };
}

test('Task schema accepts a valid task and applies defaults', async () => {
  const task = new Task({ title: '  Finish MERN assessment  ' });
  await task.validate();

  assert.equal(task.title, 'Finish MERN assessment');
  assert.equal(task.description, '');
  assert.equal(task.priority, 'Medium');
  assert.equal(task.status, 'Pending');
  assert.equal(task.deadline, null);
});

test('Task schema rejects invalid title, description, priority, and status', async () => {
  const cases = [
    { data: {}, expectedField: 'title' },
    { data: { title: 'A' }, expectedField: 'title' },
    { data: { title: 'x'.repeat(121) }, expectedField: 'title' },
    { data: { title: 'Valid', description: 'x'.repeat(501) }, expectedField: 'description' },
    { data: { title: 'Valid', priority: 'Urgent' }, expectedField: 'priority' },
    { data: { title: 'Valid', status: 'Archived' }, expectedField: 'status' },
  ];

  for (const { data, expectedField } of cases) {
    const task = new Task(data);
    await assert.rejects(
      () => task.validate(),
      (err) => err.name === 'ValidationError' && Boolean(err.errors[expectedField])
    );
  }
});

test('Task routes register /stats before /:id', () => {
  const paths = taskRoutes.stack.filter((layer) => layer.route).map((layer) => layer.route.path);
  assert.ok(paths.indexOf('/stats') !== -1);
  assert.ok(paths.indexOf('/:id') !== -1);
  assert.ok(paths.indexOf('/stats') < paths.indexOf('/:id'));
});

test('Controllers reject invalid ObjectIds and invalid inputs with HTTP 400', async () => {
  const invalidIdChecks = [
    invokeController(getTaskById, { params: { id: 'not-an-id' } }),
    invokeController(updateTask, { params: { id: '123' }, body: { title: 'Updated' } }),
    invokeController(deleteTask, { params: { id: 'abc' } }),
  ];

  for (const check of invalidIdChecks) {
    const { res, error } = await check;
    assert.equal(res.statusCode, 400);
    assert.match(error.message, /Invalid task ID format/i);
  }

  const emptyTitle = await invokeController(createTask, { body: { title: '   ' } });
  assert.equal(emptyTitle.res.statusCode, 400);
  assert.match(emptyTitle.error.message, /required/i);

  const badCreateDate = await invokeController(createTask, {
    body: { title: 'Valid task', deadline: 'not-a-date' },
  });
  assert.equal(badCreateDate.res.statusCode, 400);
  assert.match(badCreateDate.error.message, /valid date/i);

  const emptyUpdate = await invokeController(updateTask, {
    params: { id: '507f1f77bcf86cd799439011' },
    body: {},
  });
  assert.equal(emptyUpdate.res.statusCode, 400);
  assert.match(emptyUpdate.error.message, /at least one field/i);

  const badStatus = await invokeController(getTasks, { query: { status: 'Invalid' } });
  assert.equal(badStatus.res.statusCode, 400);
  assert.match(badStatus.error.message, /Invalid status filter/i);

  const badPriority = await invokeController(getTasks, { query: { priority: 'Critical' } });
  assert.equal(badPriority.res.statusCode, 400);
  assert.match(badPriority.error.message, /Invalid priority filter/i);

  const repeatedSearch = await invokeController(getTasks, { query: { search: ['first', 'second'] } });
  assert.equal(repeatedSearch.res.statusCode, 400);
  assert.match(repeatedSearch.error.message, /search.*single string/i);
});

test('Error middleware returns proper 404, 400, and 500 JSON responses', () => {
  const notFoundRes = createMockRes();
  let forwarded = null;
  notFound({ method: 'GET', originalUrl: '/api/missing' }, notFoundRes, (err) => {
    forwarded = err;
  });
  errorHandler(forwarded, {}, notFoundRes, () => {});
  assert.equal(notFoundRes.statusCode, 404);
  assert.equal(notFoundRes.body.success, false);

  const castRes = createMockRes();
  errorHandler({ name: 'CastError', kind: 'ObjectId' }, {}, castRes, () => {});
  assert.equal(castRes.statusCode, 400);
  assert.equal(castRes.body.message, 'Invalid task ID format');

  const fieldCastRes = createMockRes();
  errorHandler({ name: 'CastError', path: 'deadline' }, {}, fieldCastRes, () => {});
  assert.equal(fieldCastRes.statusCode, 400);
  assert.equal(fieldCastRes.body.message, 'Invalid value for deadline');

  const valRes = createMockRes();
  errorHandler(
    {
      name: 'ValidationError',
      errors: { title: { message: 'Task title is required' } },
    },
    {},
    valRes,
    () => {}
  );
  assert.equal(valRes.statusCode, 400);
  assert.equal(valRes.body.message, 'Task title is required');

  const jsonRes = createMockRes();
  errorHandler({ type: 'entity.parse.failed' }, {}, jsonRes, () => {});
  assert.equal(jsonRes.statusCode, 400);
  assert.match(jsonRes.body.message, /Invalid JSON/i);

  const oversizedJsonRes = createMockRes();
  errorHandler({ type: 'entity.too.large' }, {}, oversizedJsonRes, () => {});
  assert.equal(oversizedJsonRes.statusCode, 413);
  assert.match(oversizedJsonRes.body.message, /too large/i);

  const serverRes = createMockRes();
  const originalConsoleError = console.error;
  let loggedError;
  console.error = (...args) => {
    loggedError = args;
  };
  try {
    errorHandler(new Error('Boom'), {}, serverRes, () => {});
  } finally {
    console.error = originalConsoleError;
  }
  assert.equal(serverRes.statusCode, 500);
  assert.equal(serverRes.body.message, 'Internal Server Error');
  assert.match(loggedError[1].message, /Boom/);
  assert.equal(serverRes.body.stack, undefined);
});

const mongoose = require('mongoose');
const AuditLog = require('../models/AuditLog');
const { AppError } = require('../utils/AppError');

function auditRecord({ req, action, entity, entityId, diff = {}, staff = req?.staffRecord, actorType = 'staff' }) {
  return {
    actor: staff
      ? { type: actorType, id: staff._id || staff.sub, name: staff.name }
      : { type: 'system' },
    action,
    entity,
    entityId,
    diff,
    ip: req?.ip,
    at: new Date(),
  };
}

async function writeAuditEvent(event, session) {
  const record = auditRecord(event);
  if (session) await AuditLog.create([record], { session });
  else await AuditLog.create(record);
}

async function withAuditedMutation(req, { action, entity, diff = {} }, operation) {
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      result = await operation(session);
      if (result) {
        try {
          await writeAuditEvent({ req, action, entity, entityId: result._id, diff: { ...diff, outcome: 'success' } }, session);
        } catch (_error) {
          throw new AppError('Audit record could not be saved; the change was rolled back', 503, 'AUDIT_UNAVAILABLE');
        }
      }
    });
    return result;
  } finally {
    await session.endSession();
  }
}

module.exports = { auditRecord, writeAuditEvent, withAuditedMutation };

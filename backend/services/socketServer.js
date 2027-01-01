const { Server } = require('socket.io');
const { corsOptions, originAllowed, positiveInteger } = require('../config/security');
const { authenticateSession } = require('./sessionIdentity');
function createSocketServer(server) {
  const io = new Server(server, { cors: corsOptions(), allowRequest: (req, done) => done(null, originAllowed(req.headers.origin)) });
  io.use(async (socket, next) => {
    try {
      const header = socket.handshake.headers.authorization;
      socket.data.token = socket.handshake.auth?.token || (header?.startsWith('Bearer ') ? header.slice(7) : '');
      socket.data.identity = await authenticateSession(socket.data.token);
      next();
    } catch { next(new Error('Authentication required or account unavailable')); }
  });
  io.on('connection', socket => {
    const identity = socket.data.identity;
    socket.join(`${identity.role.toLowerCase()}:${identity.id}`);
    if (identity.role === 'VENDOR') socket.join(identity.id); // Existing order emitters use this room.
    const check = async () => {
      try { await authenticateSession(socket.data.token); return true; }
      catch { socket.disconnect(true); return false; }
    };
    const interval = setInterval(check, positiveInteger('SOCKET_STATUS_INTERVAL_MS', 15000, 60000));
    interval.unref();
    const expiry = setTimeout(() => socket.disconnect(true), Math.max(1, Math.min(identity.expiresAt - Date.now(), 2147483647)));
    expiry.unref();
    socket.use(async (packet, next) => { if (await check()) next(); else next(new Error('Session unavailable')); });
    socket.on('joinVendorRoom', (vendorId, ack) => {
      const allowed = identity.role === 'VENDOR' && typeof vendorId === 'string' && vendorId === identity.id;
      if (allowed) socket.join(identity.id);
      if (typeof ack === 'function') ack({ success: allowed, ...(allowed ? {} : { message: 'Room access denied' }) });
      else if (!allowed) socket.emit('authorization-error', { message: 'Room access denied' });
    });
    socket.on('disconnect', () => { clearInterval(interval); clearTimeout(expiry); });
  });
  return io;
}
module.exports = { createSocketServer };

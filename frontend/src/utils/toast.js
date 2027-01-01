const listeners = new Set();
let nextId = 1;

function emit(type, message, duration = 3500) {
  const id = nextId++;
  const payload = { id, type, message: String(message || ''), duration };
  listeners.forEach((fn) => fn(payload));
  return id;
}

export const toast = {
  success: (message, duration = 3500) => emit('success', message, duration),
  error: (message, duration = 4200) => emit('error', message, duration),
  info: (message, duration = 3500) => emit('info', message, duration),
  subscribe: (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

export default toast;

import { server } from './build/index.js';

server.on('upgrade', (request, socket, head) => {
	if (!globalThis.gameServer?.handleUpgrade(request, socket, head)) socket.destroy();
});

for (const signal of ['SIGTERM', 'SIGINT']) {
	process.once(signal, () => globalThis.gameServer?.close());
}

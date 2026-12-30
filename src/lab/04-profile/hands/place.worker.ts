import { place, type Ask } from './place';
self.onmessage = (e: MessageEvent<{ id: number; ask: Ask }>) => { self.postMessage({ id: e.data.id, placed: place(e.data.ask) }); };

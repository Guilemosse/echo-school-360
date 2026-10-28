import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
test('evento academico: notifica apenas com window disponivel; inscricao e limpeza', async () => {
  const original = globalThis.window;
  const originCustomEvent = globalThis.CustomEvent;
  class CustomEventFallback extends Event {
    constructor(name){ super(name); }
  }
  globalThis.window = new EventTarget();
  globalThis.CustomEvent ||= CustomEventFallback;
  try {
    const { notifyAcademicDataChanged, subscribeAcademicDataChanged } =
      await import('../src/lib/academico/state-events.ts');
    let count=0;
    const unsubscribe = subscribeAcademicDataChanged(() => count++);
    notifyAcademicDataChanged();
    assert.equal(count,1,'evento precisa atualizar componentes assinantes');
    window.dispatchEvent(new Event('storage'));
    assert.equal(count,2,'storage de outra aba precisa atualizar');
    unsubscribe();
    notifyAcademicDataChanged();
    assert.equal(count,2,'desinscricao precisa funcionar');
  } finally {
    if(original===undefined) delete globalThis.window; else globalThis.window=original;
    if(originCustomEvent===undefined) delete globalThis.CustomEvent; else globalThis.CustomEvent=originCustomEvent;
  }
});

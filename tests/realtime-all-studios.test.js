import { describe, it, expect, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

const rootDir = path.resolve(__dirname, '..');
const toolsJsonPath = path.join(rootDir, 'tools/tools.json');
const sharedToolsPath = path.join(rootDir, 'tools/shared-tools.js');
const tools = JSON.parse(fs.readFileSync(toolsJsonPath, 'utf8'));
const sharedToolsCode = fs.readFileSync(sharedToolsPath, 'utf8');

function bootStudioDom(slug) {
  const htmlPath = path.join(rootDir, `tools/${slug}/index.html`);
  const html = fs.readFileSync(htmlPath, 'utf8');
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    url: `http://localhost:4173/tools/${slug}/`
  });
  const win = dom.window;
  win.navigator.clipboard = {
    writeText: vi.fn().mockResolvedValue(undefined)
  };
  win.eval(sharedToolsCode);
  win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
  return { dom, win, doc: win.document };
}

describe('Universal Real-Time Engine across ALL 360 Studios', () => {
  it('wires shared-tools.js into 100% of all 360 studios in tools.json', () => {
    expect(tools.length).toBe(360);
    const missingSharedTools = [];
    for (const tool of tools) {
      const slug = tool.link.replace(/^\/+|\/+$/g, '');
      const htmlPath = path.join(rootDir, `tools/${slug}/index.html`);
      expect(fs.existsSync(htmlPath)).toBe(true);
      const html = fs.readFileSync(htmlPath, 'utf8');
      if (!html.includes('shared-tools.js')) {
        missingSharedTools.push(slug);
      }
    }
    expect(missingSharedTools).toEqual([]);
  });

  it('has clean local generator script paths (no stale query string on logging-gen.js)', () => {
    const loggingHtml = fs.readFileSync(path.join(rootDir, 'tools/logging/index.html'), 'utf8');
    expect(loggingHtml).toContain('logging-gen.js');
    expect(loggingHtml).not.toContain('logging-gen.js?t=');
  });

  const sampleStudios = [
    { slug: 'nvidia-dynamo-serving', expectedCat: 'ai' },
    { slug: 'taxgpt', expectedCat: 'ai' },
    { slug: 'kubernetes', expectedCat: 'cloud' },
    { slug: 'clickhouse-observability', expectedCat: 'observability' },
    { slug: 'opentofu-state-encryption', expectedCat: 'cicd' },
    { slug: 'asi-alignment-control', expectedCat: 'ai' },
    { slug: 'gemini-2-flash-live', expectedCat: 'ai' }
  ];

  for (const { slug, expectedCat } of sampleStudios) {
    it(`mounts live real-time telemetry bar, sparkline, study guide & hub links on /tools/${slug}/`, () => {
      const { dom, win, doc } = bootStudioDom(slug);

      const bar = doc.getElementById('tp-realtime-studio-bar');
      expect(bar).not.toBeNull();
      expect(doc.getElementById('tp-rt-status-text')?.textContent).toContain('LIVE');
      expect(doc.getElementById('tp-rt-sparkline')).not.toBeNull();
      expect(doc.getElementById('tp-rt-learn-link')?.getAttribute('href')).toBe('learn.html');
      expect(doc.getElementById('tp-rt-hub-link')?.getAttribute('href')).toBe('/studios/');
      expect(doc.getElementById('tp-rt-flow-link')?.getAttribute('href')).toBe(`/studios/flow/?studio=${slug}`);

      expect(win.TpRealtimeEngine).toBeDefined();
      expect(win.TpRealtimeEngine.getState().category).toBe(expectedCat);
      expect(win.TpRealtimeEngine.getState().ticks).toBeGreaterThanOrEqual(1);

      dom.window.close();
    });
  }

  it('reacts in real time to load scaling, chaos fault injection, pause/resume, parameter edits & snapshot export', () => {
    const { dom, win, doc } = bootStudioDom('nvidia-dynamo-serving');

    const beforeTicks = win.TpRealtimeEngine.getState().ticks;
    win.TpRealtimeEngine.tick();
    expect(win.TpRealtimeEngine.getState().ticks).toBe(beforeTicks + 1);

    // Load 5x scaling
    const loadSelect = doc.getElementById('tp-rt-load');
    loadSelect.value = '5';
    loadSelect.dispatchEvent(new win.Event('change'));
    expect(win.TpRealtimeEngine.getState().load).toBe(5);
    expect(doc.getElementById('tp-rt-status-text')?.textContent).toContain('5×');

    // Chaos injection opens stream panel and logs alert
    const chaosBtn = doc.getElementById('tp-rt-chaos');
    chaosBtn.click();
    expect(win.TpRealtimeEngine.getState().chaos).toBe(true);
    expect(doc.getElementById('tp-rt-status-text')?.textContent).toContain('DEGRADED');
    expect(doc.getElementById('tp-realtime-stream-panel')?.classList.contains('open')).toBe(true);
    expect(doc.getElementById('tp-realtime-stream-logs')?.textContent).toContain('CHAOS-INJECT');

    // Recover from chaos
    chaosBtn.click();
    expect(win.TpRealtimeEngine.getState().chaos).toBe(false);
    expect(doc.getElementById('tp-realtime-stream-logs')?.textContent).toContain('RECOVERED');

    // Mutate a real studio control and confirm [CONFIG-SYNC] event streams immediately
    const studioSelect = doc.querySelector('select:not(#tp-rt-load), input[type="range"]');
    expect(studioSelect).not.toBeNull();
    studioSelect.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(doc.getElementById('tp-realtime-stream-logs')?.textContent).toContain('[CONFIG-SYNC]');

    // Pause / Resume
    const toggleBtn = doc.getElementById('tp-rt-toggle');
    toggleBtn.click();
    expect(win.TpRealtimeEngine.getState().running).toBe(false);
    expect(doc.getElementById('tp-rt-status-text')?.textContent).toBe('PAUSED');
    toggleBtn.click();
    expect(win.TpRealtimeEngine.getState().running).toBe(true);

    // Snapshot Export returns full live telemetry + parameters + active artifact
    const snap = win.TpRealtimeEngine.exportSnapshot();
    expect(snap.studio).toBe('nvidia-dynamo-serving');
    expect(snap.category).toBe('ai');
    expect(Object.keys(snap.parameters).length).toBeGreaterThan(0);

    dom.window.close();
  });
});

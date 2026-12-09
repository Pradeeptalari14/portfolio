import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(__dirname, '..');

const FRONTIER_STUDIOS = [
  { slug: 'a2a-agent-protocol', repo: 'Pradeeptalari14/tp-a2a-agent-protocol', keyword: 'AgentCard' },
  { slug: 'nvidia-dynamo-serving', repo: 'Pradeeptalari14/tp-nvidia-dynamo-serving', keyword: 'NIXL' },
  { slug: 'firecracker-e2b-sandbox', repo: 'Pradeeptalari14/tp-firecracker-e2b-sandbox', keyword: 'Firecracker' },
  { slug: 'talos-linux-k8s', repo: 'Pradeeptalari14/tp-talos-linux-k8s', keyword: 'talosctl' },
  { slug: 'opentofu-state-encryption', repo: 'Pradeeptalari14/tp-opentofu-state-encryption', keyword: 'AES-256-GCM' },
  { slug: 'clickhouse-observability', repo: 'Pradeeptalari14/tp-clickhouse-observability', keyword: 'MergeTree' },
];

describe('2026 Frontier Studios (#355-#360) & Deep Studios Hub Features', () => {
  it('should register all 6 frontier studios in tools.json (360 total) with valid repositories', () => {
    const tools = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/tools.json'), 'utf8'));
    expect(tools.length).toBeGreaterThanOrEqual(360);
    for (const s of FRONTIER_STUDIOS) {
      const entry = tools.find(t => t.link === `${s.slug}/`);
      expect(entry, `Missing ${s.slug} in tools.json`).toBeTruthy();
      expect(entry.repository).toBe(s.repo);
      expect(entry.frontier2026).toBe(true);
    }
  });

  for (const s of FRONTIER_STUDIOS) {
    it(`should render interactive simulator and learning artifacts for ${s.slug}`, () => {
      const htmlPath = path.join(ROOT, 'tools', s.slug, 'index.html');
      const learnPath = path.join(ROOT, 'tools', s.slug, 'learn.html');
      const docxPath = path.join(ROOT, 'tools', s.slug, 'learn.docx');
      const wordPath = path.join(ROOT, 'tools', s.slug, 'learn.word');

      expect(fs.existsSync(htmlPath)).toBe(true);
      expect(fs.existsSync(learnPath)).toBe(true);
      expect(fs.existsSync(docxPath)).toBe(true);
      expect(fs.existsSync(wordPath)).toBe(true);

      const html = fs.readFileSync(htmlPath, 'utf8');
      expect(html).not.toContain('auto-approve');

      const dom = new JSDOM(html, { runScripts: 'dangerously', url: `http://localhost/tools/${s.slug}/` });
      const { document } = dom.window;
      const codeOut = document.getElementById('codeOutput');
      expect(codeOut).toBeTruthy();
      expect(codeOut.textContent.length).toBeGreaterThan(40);

      const runBtn = document.getElementById('runSimBtn');
      expect(runBtn).toBeTruthy();
      runBtn.click();
      const simLog = document.getElementById('simLog');
      expect(simLog.textContent).not.toContain('[READY]');
      expect(html).toContain(s.keyword);
    });
  }

  it('should render Quick-Inspect drawer, Stack Composer tray/modal, Frontier filter, and Sort select on /studios/', () => {
    const html = fs.readFileSync(path.join(ROOT, 'studios/index.html'), 'utf8');
    const dom = new JSDOM(html);
    const { document } = dom.window;

    expect(document.getElementById('frontierFilterBtn')).toBeTruthy();
    expect(document.getElementById('favoritesFilterBtn')).toBeTruthy();
    expect(document.getElementById('studioSortSelect')).toBeTruthy();
    expect(document.getElementById('inspectDrawer')).toBeTruthy();
    expect(document.getElementById('stackComposerTray')).toBeTruthy();
    expect(document.getElementById('stackExportModal')).toBeTruthy();
    expect(document.getElementById('copyStackScriptBtn')).toBeTruthy();
    expect(document.getElementById('downloadStackScriptBtn')).toBeTruthy();
  });
});

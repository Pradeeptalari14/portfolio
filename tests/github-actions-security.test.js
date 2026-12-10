import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const rootDir = path.resolve(__dirname, '..');
const workflowsDir = path.join(rootDir, '.github/workflows');
const workflowFiles = fs.readdirSync(workflowsDir).filter(f => f.endsWith('.yml') || f.endsWith('.yaml'));

describe('GitHub Actions Supply-Chain & Scheduled Workflow Security', () => {
  it('has .github/dependabot.yml monitoring both github-actions and npm ecosystems', () => {
    const depPath = path.join(rootDir, '.github/dependabot.yml');
    expect(fs.existsSync(depPath)).toBe(true);
    const content = fs.readFileSync(depPath, 'utf8');
    expect(content).toContain('github-actions');
    expect(content).toContain('npm');
  });

  for (const file of workflowFiles) {
    describe(`.github/workflows/${file}`, () => {
      const content = fs.readFileSync(path.join(workflowsDir, file), 'utf8');

      it('declares explicit top-level permissions and forbids write-all', () => {
        expect(content).toMatch(/^permissions:/m);
        expect(content).not.toContain('write-all');
      });

      it('pins every external action uses: to a 40-character commit SHA (no floating tags or @master)', () => {
        const usesMatches = [...content.matchAll(/uses:\s*([^\s#]+)/g)].map(m => m[1]);
        for (const ref of usesMatches) {
          if (ref.startsWith('./') || ref.startsWith('docker://')) continue;
          const parts = ref.split('@');
          expect(parts.length, `Missing @SHA in ${ref}`).toBe(2);
          expect(parts[1], `Unpinned action ref: ${ref}`).toMatch(/^[0-9a-f]{40}$/);
        }
      });

      it('sets persist-credentials: false on every actions/checkout step', () => {
        const checkoutCount = (content.match(/uses:\s*actions\/checkout@/g) || []).length;
        const persistFalseCount = (content.match(/persist-credentials:\s*false/g) || []).length;
        expect(persistFalseCount).toBe(checkoutCount);
      });

      it('configures timeout-minutes and avoids pull_request_target', () => {
        expect(content).toMatch(/timeout-minutes:\s*\d+/);
        expect(content).not.toContain('pull_request_target');
      });
    });
  }

  it('keepalive.yml uses zero third-party actions and does not request contents: write', () => {
    const keepalive = fs.readFileSync(path.join(workflowsDir, 'keepalive.yml'), 'utf8');
    expect(keepalive).not.toContain('liskin/gh-workflow-keepalive');
    expect(keepalive).not.toMatch(/contents:\s*write/);
    expect(keepalive).toMatch(/actions:\s*write/);
  });
});

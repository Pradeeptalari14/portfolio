import { defineConfig } from 'vite';
import injectHTML from 'vite-plugin-html-inject';
import { resolve, join } from 'path';
import fs from 'fs';

// Helper to find all tools dynamically
function getToolInputs() {
  const inputs = {
    main: resolve(__dirname, 'index.html'),
    skills: resolve(__dirname, 'skills/index.html'),
    projects: resolve(__dirname, 'projects/index.html'),
    enterpriseAgenticOs: resolve(__dirname, 'projects/enterprise-agentic-os.html'),
    enterpriseRagPlatform: resolve(__dirname, 'projects/enterprise-rag-platform.html'),
    aiInfraMonitoringCopilot: resolve(__dirname, 'projects/ai-infra-monitoring-copilot.html'),
    multiCloudLandingZone: resolve(__dirname, 'projects/multi-cloud-landing-zone.html'),
    observabilityPlatformK8s: resolve(__dirname, 'projects/observability-platform-k8s.html'),
    whatsappVoiceAiAssistant: resolve(__dirname, 'projects/whatsapp-voice-ai-assistant.html'),
    aiAgentGuardrailsShield: resolve(__dirname, 'projects/ai-agent-guardrails-shield.html'),
    vllmInferenceServingEngine: resolve(__dirname, 'projects/vllm-inference-serving-engine.html'),
    mcpAgenticInteropGateway: resolve(__dirname, 'projects/mcp-agentic-interop-gateway.html'),
    gpuFinopsK8sScheduler: resolve(__dirname, 'projects/gpu-finops-k8s-scheduler.html'),
    devsecopsSlsaSupplyChain: resolve(__dirname, 'projects/devsecops-slsa-supply-chain.html'),
    agenticTemporalMemoryGraph: resolve(__dirname, 'projects/agentic-temporal-memory-graph.html'),
    forwardDeployedEngineerSystems: resolve(__dirname, 'projects/forward-deployed-engineer-systems.html'),
    aiAutonomousAdsVoiceRevenue: resolve(__dirname, 'projects/ai-autonomous-ads-voice-revenue.html'),
    pigouvianAutomationTax: resolve(__dirname, 'projects/pigouvian-automation-tax.html'),
    experience: resolve(__dirname, 'experience/index.html'),
    tools: resolve(__dirname, 'tools/index.html'),
    studios: resolve(__dirname, 'studios/index.html'),
    studiosAi: resolve(__dirname, 'studios/ai/index.html'),
    studiosSi: resolve(__dirname, 'studios/si/index.html'),
    studiosAsi: resolve(__dirname, 'studios/asi/index.html'),
    studiosLearn: resolve(__dirname, 'studios/learn/index.html'),
    studiosFlow: resolve(__dirname, 'studios/flow/index.html'),
    rayCluster: resolve(__dirname, 'ray-cluster/index.html'),
    incident: resolve(__dirname, 'incident/index.html'),
    toolbox: resolve(__dirname, 'toolbox/index.html'),
    architecture: resolve(__dirname, 'architecture/index.html'),
    knowledge: resolve(__dirname, 'knowledge/index.html'),
    learning: resolve(__dirname, 'learning/index.html'),
    finops: resolve(__dirname, 'finops/index.html'),
    resume: resolve(__dirname, 'resume/index.html'),
    status: resolve(__dirname, 'status/index.html'),
    aiCatalog: resolve(__dirname, 'AI/index.html'),
    interview: resolve(__dirname, 'interview/index.html'),
    academy: resolve(__dirname, 'academy/index.html'),
    plugins: resolve(__dirname, 'plugins/index.html'),
    notFound: resolve(__dirname, '404.html'),
  };

  const toolsDir = resolve(__dirname, 'tools');
  const items = fs.readdirSync(toolsDir);
  for (const item of items) {
    const itemPath = join(toolsDir, item);
    if (fs.statSync(itemPath).isDirectory()) {
      const htmlPath = join(itemPath, 'index.html');
      if (fs.existsSync(htmlPath)) {
        // Prefix with tool_ to prevent collision with top-level routes
        const key = 'tool_' + item.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        inputs[key] = htmlPath;
      }
      const learnPath = join(itemPath, 'learn.html');
      if (fs.existsSync(learnPath)) {
        const learnKey = 'toolLearn_' + item.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        inputs[learnKey] = learnPath;
      }
    }
  }

  const studiosDir = resolve(__dirname, 'studios');
  if (fs.existsSync(studiosDir)) {
    const sItems = fs.readdirSync(studiosDir);
    for (const item of sItems) {
      const itemPath = join(studiosDir, item);
      if (fs.statSync(itemPath).isDirectory() && !['ai', 'asi', 'si', 'learn', 'flow'].includes(item)) {
        const htmlPath = join(itemPath, 'index.html');
        if (fs.existsSync(htmlPath)) {
          const key = 'studio_' + item.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
          inputs[key] = htmlPath;
        }
        const learnPath = join(itemPath, 'learn.html');
        if (fs.existsSync(learnPath)) {
          const learnKey = 'studioLearn_' + item.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
          inputs[learnKey] = learnPath;
        }
      }
    }
  }

  return inputs;
}

export default defineConfig({
  plugins: [injectHTML()],
  build: {
    rollupOptions: {
      input: getToolInputs()
    }
  },
  test: {
    include: ['tests/**/*.test.js'],
    exclude: ['**/scratch/**', '**/node_modules/**'],
    testTimeout: 30000,
    hookTimeout: 30000
  }
});

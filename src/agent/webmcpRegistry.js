/**
 * W3C WebMCP Browser Registry & Human-in-the-Loop Consent Bridge
 * (Exercises 3.1, 3.2 & Homework 2 — Slides 15, 16, 27, 31)
 *
 * - Guards all native browser calls with ('modelContext' in navigator)
 * - Registers tools via navigator.modelContext.registerTool() and tears down via unregisterTool()
 * - Mirrors tools in a local observable registry so the dual-interface Copilot UI
 *   and automated tests can inspect schemas and verify consent gating in any browser.
 */

const localTools = new Map();
const listeners = new Set();
let uiConsentHandler = null;

function notifyListeners() {
  const snapshot = Array.from(localTools.values());
  listeners.forEach((fn) => fn(snapshot));
}

export function hasNativeWebMcp() {
  return (
    typeof navigator !== 'undefined' &&
    'modelContext' in navigator &&
    navigator.modelContext != null &&
    typeof navigator.modelContext.registerTool === 'function'
  );
}

export function setUiConsentHandler(handler) {
  uiConsentHandler = typeof handler === 'function' ? handler : null;
}

export function subscribeRegisteredTools(listener) {
  listeners.add(listener);
  listener(Array.from(localTools.values()));
  return () => listeners.delete(listener);
}

export function getRegisteredTools() {
  return Array.from(localTools.values());
}

/**
 * Mandatory Human-in-the-Loop Consent Gate for ALL mutating tools (readOnlyHint: false).
 * Prefers native WebMCP client.requestUserInteraction() -> navigator.modelContext.requestUserInteraction()
 * -> accessible in-app ConsentModal. Rejects silently if no interactive human handler exists.
 */
export async function requireHumanConsent({ toolName, reason, prompt, payload }, runtimeClient) {
  const requestPayload = {
    type: 'confirm',
    toolName,
    reason,
    prompt: prompt || reason,
    payload
  };

  let confirmed = false;

  if (runtimeClient && typeof runtimeClient.requestUserInteraction === 'function') {
    confirmed = Boolean(await runtimeClient.requestUserInteraction(requestPayload));
  } else if (
    typeof navigator !== 'undefined' &&
    'modelContext' in navigator &&
    typeof navigator.modelContext?.requestUserInteraction === 'function'
  ) {
    confirmed = Boolean(await navigator.modelContext.requestUserInteraction(requestPayload));
  } else if (uiConsentHandler) {
    confirmed = Boolean(await uiConsentHandler(requestPayload));
  } else {
    throw new Error('Action blocked: no interactive human consent handler available');
  }

  if (!confirmed) {
    throw new Error('Action canceled by user');
  }

  return true;
}

export function registerWebMcpTool(toolDef) {
  localTools.set(toolDef.name, toolDef);
  notifyListeners();

  // Browser-native W3C WebMCP registration guarded with ('modelContext' in navigator)
  if (hasNativeWebMcp()) {
    navigator.modelContext.registerTool({
      name: toolDef.name,
      description: toolDef.description,
      parameters: toolDef.parameters,
      inputSchema: toolDef.parameters,
      readOnlyHint: Boolean(toolDef.readOnlyHint),
      annotations: { readOnlyHint: Boolean(toolDef.readOnlyHint) },
      execute: toolDef.execute
    });
  }

  return () => unregisterWebMcpTool(toolDef.name);
}

export function unregisterWebMcpTool(name) {
  localTools.delete(name);
  notifyListeners();

  if (
    typeof navigator !== 'undefined' &&
    'modelContext' in navigator &&
    typeof navigator.modelContext?.unregisterTool === 'function'
  ) {
    navigator.modelContext.unregisterTool(name);
  }
}

export async function invokeLocalWebMcpTool(name, params = {}, runtimeClient = null) {
  const tool = localTools.get(name);
  if (!tool) {
    throw new Error(`WebMCP tool "${name}" is not currently registered.`);
  }
  return tool.execute(params, runtimeClient);
}

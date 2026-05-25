export interface WorkflowDocument {
  type: 'workflow';
  name: string;
  description?: string;
  actions: WorkflowAction[];
}

export interface WorkflowAction {
  id: string;
  type: string;
  label?: string;
  props: Record<string, unknown>;
  actions: WorkflowAction[];
  success: WorkflowAction[];
  failure: WorkflowAction[];
  after: string[];
  catch: WorkflowAction[];
  finally: WorkflowAction[];
}

export interface WorkflowDiagnostic {
  severity: 'error' | 'warning' | 'info';
  code: string;
  path: string;
  message: string;
}

export interface WorkflowGraph {
  nodes: Array<{
    id: string;
    actionId: string;
    type: string;
    label: string;
    category: string;
    props: Record<string, unknown>;
  }>;
  edges: Array<{
    from: string;
    to: string;
    label?: string;
    unresolved?: boolean;
  }>;
}

export function parseWorkflow(input: string | object, options?: object): WorkflowDocument;
export function parseWorkflowSketch(source: string): WorkflowDocument;
export function normalizeWorkflow(input: unknown, options?: object): WorkflowDocument;
export function validateWorkflow(workflow: WorkflowDocument, options?: object): WorkflowDiagnostic[];
export function hasBlockingDiagnostics(diagnostics: WorkflowDiagnostic[]): boolean;
export function repairWorkflow(workflow: WorkflowDocument): object[];
export function buildWorkflowGraph(workflow: WorkflowDocument): WorkflowGraph;
export function workflowToMermaid(workflow: WorkflowDocument, options?: object): string;
export function renderWorkflowHtml(workflow: WorkflowDocument, options?: object): string;
export function dryRunWorkflow(workflow: WorkflowDocument, options?: object): object;


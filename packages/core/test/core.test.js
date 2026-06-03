import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWorkflowGraph,
  dryRunWorkflow,
  parseWorkflow,
  parseWorkflowSketch,
  validateWorkflow,
  workflowToMermaid
} from '../src/index.js';

test('parses workflow sketch with sequence and dependency', () => {
  const workflow = parseWorkflowSketch(`
workflow "Product detail click"
  saveSelected: saveData
    target "global"
    key "selectedProductId"
    data "= item.id"
  openDetail: activity "screens/product-detail.xconj"
    after saveSelected
`);
  assert.equal(workflow.name, 'Product detail click');
  assert.equal(workflow.actions.length, 2);
  assert.equal(workflow.actions[0].type, 'saveData');
  assert.equal(workflow.actions[0].props.target, 'global');
  assert.equal(workflow.actions[1].props.xcon, 'screens/product-detail.xconj');
  assert.deepEqual(workflow.actions[1].after, ['saveSelected']);
});

test('parses nested control actions and anonymous no-argument actions', () => {
  const workflow = parseWorkflowSketch(`
workflow "Control nesting"
  main: batch
    showReady: toast "Ready"
  goBack
`);
  assert.equal(workflow.actions.length, 2);
  assert.equal(workflow.actions[0].type, 'batch');
  assert.equal(workflow.actions[0].actions.length, 1);
  assert.equal(workflow.actions[0].actions[0].type, 'toast');
  assert.equal(workflow.actions[1].type, 'goBack');
});

test('supports note actions as documentation nodes', () => {
  const workflow = parseWorkflowSketch(`
workflow "Sunday Service Flow"
  prep: note "Prepare slides and bulletin"
  worship: note "Opening worship"
    after prep
  note "Pastoral greeting"
`);
  const diagnostics = validateWorkflow(workflow);
  const graph = buildWorkflowGraph(workflow);
  const trace = dryRunWorkflow(workflow);

  assert.equal(workflow.actions[0].type, 'note');
  assert.equal(workflow.actions[0].label, 'Prepare slides and bulletin');
  assert.equal(diagnostics.some((item) => item.code === 'unknown-action-type'), false);
  assert.equal(diagnostics.some((item) => item.code === 'unknown-category'), false);
  assert.equal(graph.nodes[0].category, 'documentation');
  assert.match(workflowToMermaid(workflow), /class prep documentation/);
  assert.match(trace.steps[0].effect, /Prepare slides and bulletin/);
});

test('normalizes json action documents', () => {
  const workflow = parseWorkflow({
    type: 'batch',
    mode: 'queue',
    actions: [
      { type: 'saveData', target: 'global', key: 'id', data: '= item.id' },
      { type: 'activity', xcon: 'screens/detail.xconj' }
    ]
  });
  assert.equal(workflow.type, 'workflow');
  assert.equal(workflow.actions[0].type, 'batch');
  assert.equal(workflow.actions[0].actions.length, 2);
});

test('validates unsafe and missing shapes', () => {
  const workflow = parseWorkflowSketch(`
workflow "Unsafe"
  run: script
    code "alert(1)"
  badNav: activity
`);
  const diagnostics = validateWorkflow(workflow);
  assert.ok(diagnostics.some((item) => item.code === 'unsafe-action-type'));
  assert.ok(diagnostics.some((item) => item.code === 'missing-xcon'));
});

test('builds graph, mermaid, and dry-run trace without execution', () => {
  const workflow = parseWorkflowSketch(`
workflow "Deploy"
  test: command "npm test"
  publish: command "npm publish"
    after test
`);
  const graph = buildWorkflowGraph(workflow);
  assert.equal(graph.nodes.length, 2);
  assert.ok(workflowToMermaid(workflow).includes('flowchart TD'));
  const trace = dryRunWorkflow(workflow);
  assert.equal(trace.executed, false);
  assert.equal(trace.steps[0].status, 'simulated');
  assert.match(trace.steps[0].effect, /external host executor/);
});

test('resolves dependency edges for action ids that require graph slugs', () => {
  const workflow = parseWorkflow({
    type: 'workflow',
    name: 'Slugged dependency',
    actions: [
      { id: 'save selected', type: 'saveData', target: 'global', key: 'id' },
      { id: 'open detail', type: 'activity', xcon: 'screens/detail.xconj', after: ['save selected'] }
    ]
  });
  const graph = buildWorkflowGraph(workflow);
  const edge = graph.edges.find((item) => item.label === 'after');
  assert.deepEqual(edge, { from: 'save_selected', to: 'open_detail', label: 'after', unresolved: false });
});

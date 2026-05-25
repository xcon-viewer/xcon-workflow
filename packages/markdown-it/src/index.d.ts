import MarkdownIt from 'markdown-it';

export interface XconWorkflowMarkdownItOptions {
  showTrace?: boolean;
  showMermaid?: boolean;
}

export default function xconWorkflowMarkdownIt(md: MarkdownIt, options?: XconWorkflowMarkdownItOptions): void;


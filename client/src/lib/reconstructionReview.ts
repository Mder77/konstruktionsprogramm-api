import type { ReconstructionBatch, ReconstructionJob } from "./reconstructionBatch";
import type { ReviewStatus } from "./reconstructionWorkspace";
export type ReviewFilter = "all" | ReviewStatus;
export type ReviewJournalEntry = { id: string; nodeId: string; label: string; previous: ReviewStatus; next: ReviewStatus; at: string };
export function isConflictFree(job: ReconstructionJob): boolean { return job.questions.every(question => !question.blocking || question.answered) && job.bomLines.every(line => line.status === "matched") && job.parts.every(part => part.confidence !== "low") && job.stage !== "blocked" && job.stage !== "failed"; }
export function bulkApprovableJobs(batch: ReconstructionBatch): string[] { return batch.jobs.filter(isConflictFree).map(job => job.id); }
export function filterReviewNodes<T extends { status: ReviewStatus }>(nodes: T[], filter: ReviewFilter): T[] { return filter === "all" ? nodes : nodes.filter(node => node.status === filter); }
export function recordReviewChange(nodeId: string, label: string, previous: ReviewStatus, next: ReviewStatus): ReviewJournalEntry { return { id: `REVIEW-${Date.now()}-${nodeId}`, nodeId, label, previous, next, at: new Date().toISOString() }; }
export function summarizeReviewJournal(entries: ReviewJournalEntry[]) { return { total: entries.length, approved: entries.filter(entry => entry.next === "approved").length, questions: entries.filter(entry => entry.next === "review").length, blocked: entries.filter(entry => entry.next === "blocked").length }; }
export function filterDependencyTree<T extends { status: ReviewStatus; children: T[] }>(node: T, filter: ReviewFilter): T | null { if (filter === "all") return node; const children = node.children.map(child => filterDependencyTree(child, filter)).filter((child): child is T => child !== null); return node.status === filter || children.length > 0 ? { ...node, children } : null; }

# An Evidence-Guided Dependency-Aware Multi-Agent Framework for Reliable Autonomous Software Development

**Author:** [Student Name]  
**Affiliation:** [Department, University]  
**Email:** [Institutional Email]

## Abstract
Large language model (LLM)-based agents can assist with software engineering activities, but coordinating multiple agents introduces challenges involving task ordering, verification, and traceability. This paper presents AgentForge AI, a local-first prototype that models software generation as a dependency-aware workflow involving requirement analysis, architecture design, artifact generation, verification, and failure review. The workflow represents tasks with prerequisite relationships and records explicit evidence for generated artifacts. A deterministic local baseline supports reproducibility without paid model APIs. The current prototype evaluates structural artifact presence and requirement traceability; it does not establish runtime correctness or production security. A controlled evaluation comparing single-agent, fixed multi-agent, and proposed workflows is planned. Quantitative findings will be inserted only after experiments are executed.

**Index Terms—** multi-agent systems, software engineering, task dependency, evidence-based verification, LLM agents, orchestration.

## I. INTRODUCTION
Software development involves interdependent activities including requirement analysis, architecture design, implementation, testing, and debugging. LLM-based agents can support these activities, but conversational handoffs alone may accept unverified outputs or start dependent work before prerequisites are satisfied. This work investigates explicit dependency management and evidence recording in a multi-agent software generation workflow.

## II. PROBLEM STATEMENT
A multi-agent software workflow must coordinate specialized tasks while preserving the relationship between requirements, generated artifacts, and verification outcomes. This project addresses the lack of explicit, machine-readable evidence and dependency state in a lightweight prototype. It targets a reproducible workflow that can operate locally and expose intermediate decisions for inspection.

## III. RESEARCH OBJECTIVES
1. Represent software-generation tasks and prerequisite relationships explicitly.
2. Separate requirement analysis, architecture, development, verification, and failure review into specialized roles.
3. Record evidence for each verification check.
4. Compare the proposed workflow with simpler baselines using identical tasks and evaluation criteria.
5. Report limitations and failure cases transparently.

## IV. RELATED WORK
Complete this section using verified primary sources on LLM-based software engineering agents, multi-agent collaboration, repository-level code generation, agent benchmarks, and software testing agents. For each source, record the problem, method, benchmark, findings, and limitation. Do not cite papers that have not been read and verified.

## V. PROPOSED METHODOLOGY
### A. Workflow representation
AgentForge models the process as a directed acyclic graph (DAG). A downstream task is eligible only after its prerequisite task has completed. The current prototype uses requirement analysis → architecture design → artifact generation → evidence verification → failure review.

### B. Specialized roles
The workflow separates project management, requirements analysis, architecture design, development, testing, and debugging. The current local baseline uses deterministic logic to ensure reproducibility. Model-backed agents are a planned extension and must be evaluated separately.

### C. Evidence-guided verification
The tester produces structured records containing each check, pass/fail outcome, and totals. Current checks verify required files and requirements-document presence. These are structural checks, not execution-based tests or semantic correctness checks.

### D. Human oversight
Generated artifacts are presented for review. The prototype does not automatically deploy generated applications. Human review is required before real-world use.

## VI. SYSTEM IMPLEMENTATION
The prototype uses React, TypeScript, and Vite for the interface and Python FastAPI for the service layer. The workflow is implemented as Python modules. Generated artifacts are downloadable as a ZIP file. The initial version stores project results in process memory; persistent storage, authentication, isolated code execution, and production deployment remain future work.

## VII. EXPERIMENTAL DESIGN
### A. Research questions
- RQ1: Does explicit dependency orchestration improve workflow completion and traceability?
- RQ2: Does evidence recording help detect incomplete artifacts?
- RQ3: What execution-time and resource trade-offs are introduced?

### B. Baselines
1. Single-agent baseline: one agent produces a project package.
2. Fixed multi-agent baseline: specialized agents execute in a predefined sequence without evidence-gated acceptance.
3. Proposed workflow: dependency-aware stages with explicit evidence records.

### C. Task set
Prepare [N] software briefs across simple, medium, and complex categories. Each brief must have a predefined checklist of expected requirements and artifacts. Publish prompts and checklists where permitted.

### D. Metrics
- Workflow completion rate = completed workflows / attempted workflows.
- Artifact completeness = required artifacts present / required artifacts expected.
- Requirement traceability = requirements linked to an artifact or design element / total requirements.
- Verification detection rate = seeded incomplete artifacts correctly flagged / seeded incomplete artifacts.
- End-to-end latency = elapsed time from submission to final report.
- Resource cost = model tokens or local compute time, where measurable.

### E. Reproducibility
Use the same task set, prompts, model version, temperature, timeout, and hardware conditions across applicable baselines. Repeat stochastic runs and report mean, standard deviation, sample size, and failures. Preserve raw logs and version identifiers.

## VIII. RESULTS
**Do not insert fabricated results.** Populate only after running experiments.

| Metric | Single-agent | Fixed multi-agent | Proposed |
|---|---:|---:|---:|
| Workflow completion rate | TBD | TBD | TBD |
| Artifact completeness | TBD | TBD | TBD |
| Requirement traceability | TBD | TBD | TBD |
| Verification detection rate | TBD | TBD | TBD |
| Mean latency (s) | TBD | TBD | TBD |

Report task count, repetitions, hardware, model, failures, and uncertainty. If only the deterministic MVP is evaluated, limit conclusions to that implementation.

## IX. DISCUSSION
Discuss whether evidence records improved observability, whether dependency enforcement prevented premature execution, and what overhead was introduced. Analyze ambiguous requirements, incomplete artifacts, false-positive checks, and unavailable model services. Distinguish measured outcomes from design expectations.

## X. ETHICAL CONSIDERATIONS AND LIMITATIONS
Generated code may contain defects or insecure patterns. The prototype does not execute arbitrary generated code on the host and does not certify code as secure. Real deployments require sandboxing, secrets management, access control, dependency scanning, human review, and privacy-aware prompt handling. The deterministic requirement parser is a baseline, not a general natural-language understanding solution.

## XI. CONCLUSION
This paper presents a prototype design for dependency-aware multi-agent software generation with structured evidence records. The approach makes workflow state and artifact checks inspectable. Future work includes sandboxed runtime testing, persistent storage, model-backed agents, broader benchmark tasks, and controlled comparisons.

## REFERENCES
[1] Add verified primary research on LLM-based software engineering agents.  
[2] Add verified research on multi-agent coordination and orchestration.  
[3] Add verified research on repository-level code-generation benchmarks.  
[4] Add verified research on automated software testing and program repair.

**Formatting note:** This is a content draft, not a camera-ready IEEE paper. Apply the target venue's official IEEE template, citation style, page limit, and author requirements before submission.

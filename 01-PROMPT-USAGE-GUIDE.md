# Prompt Usage Guide

## 1. Selecting a prompt
Open [02-MASTER-PROMPT-INDEX.md](02-MASTER-PROMPT-INDEX.md), pick the workflow that matches your situation, then open the prompt. Check "When to Use", "Required Inputs" and "Prerequisites" first.

## 2. Providing the master context
Attach `00-LAKSHAY-MASTER-CONTEXT.md` to the conversation (Claude Code: reference the file path; chat tools: paste it). Every prompt also embeds a short context block, but the file carries the full detail.

## 3. Supplying repository files
In Claude Code or Kilo Code, run from the repository root so the assistant can read files. In a chat tool, paste only the relevant files and diffs. The prompts tell the assistant to inspect the repository first; do not skip that.

## 4. Providing logs and errors
Paste the complete traceback, the command that produced it, relevant `nvidia-smi` output and recent `git diff`. Remove secrets, tokens and `.env` values first.

## 5. Customizing prompts
Replace only the bracketed or contextual details (model name, week number, file paths). Keep the safety, inspection and reporting sections.

## 6. Using Claude Code
Start in the repo on the `lakshay` branch, paste the prompt, review each proposed command, and approve installs, migrations and Git operations manually. Do not allow automatic commits or pushes.

## 7. Using Kilo Code
Use the same prompt in the Architect or Code mode matching the task type (see section 8). Keep auto-approve off for shell commands, installs and file deletions.

## 8. Prompt types
- **Research** (P01, P03, P16): read-only, sourced answers; no code changes.
- **Environment** (P02): inspect first, propose commands, approve before running.
- **Implementation** (P04–P10): code changes with tests and a completion report.
- **Debugging** (P13): root cause with evidence before any edit.
- **Testing/security** (P11, P12): run in dev environments, report observed results.
- **Review/docs/git** (P14, P15): analysis and text output; no history changes.

## 9. Reviewing generated code
Read the diff. Run the tests yourself. Check that it matches the existing architecture, did not add unneeded dependencies, contains no secrets, and that the completion report's claims match real output.

## 10. Updating prompts after architecture changes
When a decision changes (model, storage, API), update `00-LAKSHAY-MASTER-CONTEXT.md` first, then edit affected prompts and their related-prompt links, and note the date in the prompt's header comment or your changelog.

---
title: 'How I Use Claude Code'
description: 'How I set up Claude Code: CLAUDE.md, source code folders, skills, plan mode, reviews, testing and voice input'
publishedAt: 2026-01-26
---

This is how I work with Claude Code: my global config, the source code I give it, the skills I load, how I plan and test, and how I use voice input to give it context faster than I can type.

## Philosophy: Debug Your Setup, Not the AI

AI writes 100% of my code. For most developers, it should be at least 90%. So I spend my time on testing and verifying that the code works.

When Claude failed to deliver what I expected, my first instinct used to be frustration. Now, I treat it like debugging a junior engineer's environment: the problem is usually missing context or broken tooling.

**Start with native Claude Code.** I avoid complex plugins. Opus 4.5 can handle virtually any software engineering task when given the right environment.

When something goes wrong, I run through a debugging checklist:

1.  **Missing CLI tools?** Does Claude have access to standard tools like `gh` (GitHub), `vercel`, and my package manager aliases (like `ni` for install or `nr` for run, using `@antfu/ni`)? CLI tools are well documented and they work.
2.  **Missing CLAUDE.md constraints?** Did I forget to specify project conventions or safety rules?
3.  **Missing domain skills?** Does Claude know the specific framework patterns for this codebase?
4.  **Missing MCP?** Only as a last resort, when no CLI exists for the task (I only use Figma MCP for design work).

## 1. The Foundation: CLAUDE.md

Every session loads my global configuration from `~/.claude/CLAUDE.md`. It tells Claude to use my command-line aliases and git habits.

```markdown
In all interactions and commit messages, be extremely concise and sacrifice grammar for the sake of clarity.

# Bash commands
- Prefer pnpm over npm or yarn
  - If the project has a package-lock.json, use npm
  - If the project has a yarn.lock, use yarn
- Aliases that automatically use the right package manager:
  - `ni` for installing packages
  - `b` for running build scripts
  - `nr <script-name>` to run any other build script
  - `lf` to run lint fix
  - `tp` to run typecheck

- Commit messages: one line, less than 50 chars
- Everytime you need to interact with a repo use the gh cli

# CLI (prefer CLI over MCP)
- Primary GitHub interaction: `gh` cli
- Primary Vercel interaction: `vercel` cli
- NuxtHub CLI is DEPRECATED. Deployments happen via git push

# Subagents
- Always use `model: "opus"` when spawning subagents via Task tool

# Project Folders
- `~/repros/` - Bug reproductions (git repo)
- `~/templates/` - Starter templates (antfu, atinux, nuxt-ui, supersaas)
- `~/references/` - Source code refs (better-auth, h3, nitro, nuxt-core, vitest)
- `~/nuxt/skills/` - Claude skills for Nuxt ecosystem
```

## 2. Giving Source Code to the AI

Skills provide general knowledge, but sometimes Claude needs access to raw source code. I maintain dedicated folders for this purpose:

```
~/repros/      Bug reproductions (git repo)
~/templates/   Starter templates (antfu, atinux, nuxt-ui, supersaas)
~/references/  Source code refs (better-auth, h3, nitro, nuxt-core, vitest)
~/nuxt/skills/ Published skills for the Nuxt ecosystem
```

**~/references/** contains cloned repositories of libraries I work with frequently. When debugging an issue in Nuxt, Claude can read the actual implementation in `~/references/nuxt-core/`. When integrating better-auth, it reads `~/references/better-auth/` to understand the internals. This is more reliable than skills for complex debugging because Claude sees the real code.

**~/templates/** holds starter projects. Instead of explaining "create a Nuxt app with Nuxt UI and auth," I say "copy ~/templates/nuxt-ui as the base." Claude gets the exact configuration, dependencies, and patterns I expect.

**[~/repros/](https://github.com/onmax/repros)** is a git repository for bug reproductions. Each issue gets its own folder with a minimal reproduction case. This isolates problems and makes them shareable via StackBlitz.

For libraries I only need once, I skip the permanent folders:

```bash
cd /tmp && git clone https://github.com/some/library
```

Claude can explore it, I get my answer, and the folder disappears on reboot.

## 3. Skills: Progressive Context Loading

I keep tools and knowledge (skills) apart, instead of using the Model Context Protocol (MCP) for everything.

For tools, I prefer a CLI over MCP. Standard command-line tools like `gh`, `vercel`, and package managers are more reliable, better documented, and already installed. MCP adds complexity and failure points. I only reach for MCP when there's no CLI equivalent (like Figma for design work).

Skills are text files with domain knowledge that Claude loads on demand, so they use few tokens:

1.  **Metadata** (~100 tokens): Name, description, and trigger rules.
2.  **SKILL.md body**: Core patterns and APIs.
3.  **references/**: Detailed documentation loaded only when specifically requested.

If I'm working on a Nuxt UI component, Claude loads `vue` → `nuxt-ui` → `reka-ui` one after another, and only what the task needs.

My Nuxt ecosystem skills include: `nuxthub`, `motion`, `vue`, `nuxt-ui`, `reka-ui`, `nuxt-modules`, `nuxt-content`, `nuxt-better-auth`, `vueuse`, and more.

Skills usually need to be fetched manually. After Claude finishes a plan or completes a task, I explicitly ask it to review the work using relevant skills: "use the vue skill to check this component" or "load nuxthub skill and verify the database schema." That way Claude also applies those patterns during review.

You can install them via:

```bash
npx skills add onmax/nuxt-skills
```

See the full library at [github.com/onmax/nuxt-skills](https://github.com/onmax/nuxt-skills).

## 4. Plan Mode: Design Before Code

This is the workflow that matters most to me.

For any non-trivial feature, I forbid Claude from writing code initially. We enter **Plan Mode** to explore the codebase together, understand existing patterns, and agree on a file-by-file strategy before touching anything.

The process:

1.  **Forbid code**: "Don't write code yet. Let's plan first."
2.  **Explore together**: Read existing files to verify the current architecture.
3.  **Surface open questions**: Claude must ask about anything unclear: edge cases, naming conventions, error handling, scope.
4.  **Agree on strategy**: Define which files to modify, the order of operations, and the exact changes.
5.  **Implement**: We write code only once we agree.

Claude should challenge assumptions: "Should this handle the empty state?" "Do you want this to be backwards compatible?" "What happens when X fails?" Otherwise these gaps become bugs or rework.

I did this for the [refactor of NuxtHub DevTools](https://github.com/nuxt-hub/core/pull/776). The PR touched dozens of files with architectural changes. Without planning, Claude would have guessed at implementation details, and I would have spent the time correcting it. We mapped every file change before writing any code.

## 5. Advanced Workflows

I also have workflows for specific tasks.

### The Review Swarm

My `/review` command spawns 22 parallel agents. It matches file patterns to decide which reviewers run:

-   **Security & Auth**: `security-reviewer`, `auth-reviewer` (activates on auth files)
-   **Accessibility**: `a11y-reviewer` (activates on UI components)
-   **Framework Patterns**: `vue-reviewer`, `nuxt-reviewer`, `nuxthub-reviewer`
-   **Code Quality**: `typescript-reviewer`, `code-quality`, `performance`
-   **Infrastructure**: `db-reviewer`, `config-reviewer`, `api-reviewer`, `ci-reviewer`
-   **Testing**: `test-analyzer`, `deps-reviewer`
-   **Context**: `git-validator`, `context-explorer`, `github-api`
-   **Documentation**: `documentation`, `i18n-reviewer`
-   **Strategic**: `maintainer-mindset`, `drawbacks-analyzer`

Together they catch issues, like a missing accessibility attribute or a database migration conflict, that a single generalist pass would miss.

### The Writer Skill

Writing is often slower than coding for me, so I built a multi-agent loop for the drafts:

1.  **Gemini 3 Pro** writes the initial draft.
2.  **Claude** reviews autonomously for accuracy, clarity, and completeness.
3.  **Loop** until approved (up to 15 iterations).
4.  **DeepL** polishes grammar and style.

This blog post was produced using this workflow.

### Document Writer

For documentation and README files, I use the [`document-writer`](https://github.com/onmax/nuxt-skills/tree/master/skills/document-writer) skill. It provides writing style guidance extracted from official Nuxt documentation patterns:

-   **Writing style**: Active voice (85%+), present tense, subject-first sentences.
-   **Sentence patterns**: Subject-first declarative (60%), imperative instructions (25%), contextual openers (15%).
-   **Modal verb precision**: `can` (optional), `should` (recommended), `must` (required).
-   **Content structure**: Blog frontmatter, section patterns, appropriate callout types.

This skill explicitly **overrides the brevity rules** in my `CLAUDE.md`. Documentation must be grammatically correct and use complete sentences, even when my global config sacrifices grammar for conciseness.

The skill chains with `nuxt-content` for MDC syntax and `nuxt-ui` for component props. When writing docs for a Nuxt project, Claude loads `document-writer` → `nuxt-content` → `nuxt-ui` progressively.

I use this for coworker documentation, library READMEs, and contribution guides.

### TypeScript Library

The [`ts-library`](https://github.com/onmax/nuxt-skills/tree/master/skills/ts-library) skill encodes patterns I extracted from studying 20+ high-quality libraries: unocss, shiki, unplugin, vite, vitest, vueuse, zod, trpc, and drizzle-orm.

It covers:

-   **Package exports**: Dual CJS/ESM setup, `moduleResolution: "Bundler"`, proper `sideEffects: false`.
-   **Build tooling**: When to use tsdown vs unbuild.
-   **Type inference**: Advanced TypeScript patterns for type-safe APIs (builder, factory, plugin patterns).
-   **Release workflow**: CI/CD setup, changelogs, semantic versioning.

When I start a new library, Claude loads this skill and applies those patterns. The references are split by concern (project-setup, package-exports, type-patterns, release), so only relevant sections consume tokens.

### Skill Creator

The [`skill-creator`](https://github.com/onmax/claude-config/tree/master/skills/skill-creator) skill documents how to create skills. It teaches Claude:

-   **Progressive disclosure**: Metadata (~100 tokens) → SKILL.md body (<5k words) → references (unlimited). Only load what's needed.
-   **Degrees of freedom**: High freedom for flexible tasks (text instructions), low freedom for fragile operations (specific scripts).
-   **Skill anatomy**: SKILL.md (required), plus optional `scripts/`, `references/`, and `assets/` directories.
-   **Conciseness principle**: "The context window is a public good." Only add context the model doesn't already have.

When I need a new skill, I invoke this and Claude scaffolds it following the same patterns I use everywhere else.

### Agent-Browser

For testing web applications, I use browser automation via the Playwright MCP. Without it the LLM can't see the page:

-   **Problem**: Need to test deployed apps, fill forms, or verify UI states.
-   **Solution**: [`agent-browser`](https://github.com/onmax/claude-config/tree/master/skills/agent-browser) skill with Playwright integration.
-   **Pattern**: Snapshot-first; always capture page state before interacting.

I use this for testing authentication flows on staging and automating repetitive form submissions.

### Frontend Design

For UI work, I use the [`frontend-design`](https://github.com/onmax/claude-config/tree/master/skills/frontend-design) skill. It guides Claude away from the generic AI look. I use it for landing pages, dashboards, and components that need good design.

## 6. Reproductions & Testing (The "AI Tax")

AI-generated code has to be verified. I call the time I spend on testing it the "AI Tax".

### The pnpm pack Workflow

When contributing to a library, running tests locally isn't enough. Your fix might work in the dev environment but break when users install the published package. The issue is that dev mode has access to source files, but published packages only include what is in the `dist/` folder and the `exports` field.

`pnpm pack` creates a `.tgz` file exactly like npm would publish. I install this tarball in a fresh project to simulate what users will experience:

```bash
# In the library you're fixing
pnpm pack
# Creates my-lib-1.0.0.tgz

# In a test project
cd /tmp && mkdir test-env && cd test-env
pnpm init && pnpm add ~/projects/my-lib/my-lib-1.0.0.tgz

# Now test: can you import what you expect?
# Are the types correct? Does the runtime code work?
```

This catches missing files in package.json `exports`, forgotten build steps, incorrect entry points, missing dependencies, and type declaration issues. If it works after `pnpm pack`, it will work for users.

### The Repros Workflow

Each reproduction follows a strict structure:

-   **Folder naming**: `{library}-{issue}` for the bug, `{library}-{issue}-fix` for the fix.
-   **StackBlitz links**: Every PR body includes instant-verification links.
-   **Structured README**: Problem, Verify, Expected, Actual, Fix.
-   **pnpm patch**: Test fixes locally via patch before creating PRs.

Example for `nuxthub-727`:

1.  Create `~/repros/nuxthub-727/` with a minimal reproduction.
2.  Verify the bug exists.
3.  Create `~/repros/nuxthub-727-fix/` with a pnpm patch.
4.  Verify the fix works.
5.  Create a PR with StackBlitz links to both.

See the full workflow at [github.com/onmax/claude-config](https://github.com/onmax/claude-config).

## 7. Voice Input: SuperWhisper

I use SuperWhisper for voice-to-text input. With voice I can "dump" my brain faster than I can type: architectural decisions, bug reproduction steps, details. I speak loosely, the transcription captures everything, and Claude extracts the technical requirements.

## Conclusion

This takes work upfront. You need to maintain your skills, write your `CLAUDE.md`, and plan before coding.

With this setup I've worked on [critical asyncData fixes in Nuxt core](https://github.com/nuxt/nuxt/pull/34079) and the [NuxtHub DevTools refactor](https://github.com/nuxt-hub/core/pull/776).

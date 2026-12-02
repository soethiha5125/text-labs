# Linux Text Lab Project Specification

## Product overview

Linux Text Lab is a personal, local-first web application for learning Linux
text processing through hands-on challenges with real Linux commands. Its core
learning loop is to attempt a task, run commands, receive feedback, and review
alternative solutions.

The project is implemented in phases. The foundation and learning-content
phases are in scope for the current release; later capabilities below describe
the intended architecture and must not be treated as implemented.

## Technology decisions

| Area | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla TypeScript |
| TypeScript compiler | `tsc` |
| Browser modules | ES Modules |
| Backend | Python 3, FastAPI |
| API validation | Pydantic |
| Backend tests | pytest |
| Challenge content | JSON |
| Terminal UI (planned) | xterm.js |
| Communication (planned) | HTTP and WebSocket |
| Linux execution (planned) | Rootless Podman |
| Progress storage (planned) | SQLite |

The frontend must not use React, Next.js, Vue, Angular, Svelte, or Vite.
TypeScript source lives in `frontend/src/` and compiles to browser-compatible
JavaScript in `frontend/dist/`.

## Learning roadmap

| Day | Topic | Initial status |
| --- | --- | --- |
| 1 | grep, egrep, wc, head, tail | Completed |
| 2 | cut, tr, column | Completed |
| 3 | sort, uniq | Next |
| 4 | xargs and pipelines | Upcoming |
| 5 | sed fundamentals | Upcoming |
| 6 | Advanced sed | Upcoming |
| 7 | awk fundamentals | Upcoming |
| 8 | Advanced awk | Upcoming |
| 9 | paste and join | Upcoming |
| 10 | Integrated production log investigation | Upcoming |

## Phase 1: project foundation and dashboard

Phase 1 includes:

- A responsive, accessible dashboard with Dashboard, Lessons, Challenges, and
  Terminal navigation; only Dashboard is functional.
- Roadmap content stored separately as JSON, with initial progress derived
  from roadmap statuses.
- TypeScript interfaces for roadmap and lesson data, strict compiler settings,
  ES module output, and a browser-targeted build using `tsc`.
- A minimal FastAPI application exposing `GET /api/health`.
- pytest coverage for the health endpoint, setup instructions, and this
  specification.

Phase 1 does not execute learner commands or persist progress. The navigation
entries for Lessons, Challenges, and Terminal are placeholders.

## Phase 2: learning content

- Typed lesson and challenge models with JSON-backed sample content.
- A lesson viewer for objectives, explanations, syntax, examples, common
  mistakes, production use cases, and linked challenges.
- A challenge viewer for scenarios, instructions, sample files, difficulty,
  and expected outcomes.
- Progressive hints and a solution reveal shown only after completion or an
  explicit learner request. Phase 2 has no challenge completion workflow, so
  the solution can be revealed only by explicit request.

Phase 2 does not execute commands, validate submissions, or persist progress.
Terminal execution, challenge validation, and progress remain future phases.
Because Phase 2 content is static client-side JSON, hiding a solution until a
learner requests it is a presentation rule, not a confidentiality boundary.

## Intended product capabilities after Phase 2

The product is expected to add:

- Interactive terminal sessions with command history and workspace reset.
- Progress tracking for lesson completion, attempts, scores, and timestamps,
  resumed after application restart.

## Intended architecture and security

The browser will communicate with FastAPI over HTTP and WebSocket. FastAPI will
manage learning content, progress, terminal sessions, and challenge
validation. Terminal sessions are intended to run in isolated rootless Podman
containers, never as commands directly on the host.

Before terminal execution is enabled, sandboxing must be verified and must:

- Run containers as non-root users with CPU, memory, process-count, and
  execution-time limits.
- Disable network access by default.
- Restrict writable filesystems and mounted directories.
- Never mount a host home directory or the Podman socket into learner
  containers.
- Use isolated per-session workspaces and clean up expired sessions.

These are future-phase requirements; Phase 1 contains no terminal execution,
container integration, or WebSocket service.

## Development phases

1. Foundation: project structure, TypeScript setup, responsive dashboard,
   roadmap JSON, and FastAPI health endpoint.
2. Learning content: typed lesson models, lesson viewer, challenge viewer, and
   progressive hints.
3. Terminal: xterm.js, rootless Podman sessions, PTY WebSocket, reset, and
   cleanup.
4. Validation: challenge contracts, output and filesystem checks, and learner
   feedback.
5. Progress: SQLite persistence, attempts, completion, and resume.
6. Advanced labs: production log investigations and integrated exercises.

## MVP acceptance criteria

The eventual MVP should display the roadmap and initial progress, load lessons
and challenges from structured content, execute Linux commands only in an
isolated container, provide meaningful challenge feedback, persist progress,
and keep the host isolated from learner commands.

## Out of scope

Public accounts, multi-user hosting, cloud deployment, leaderboards, social
features, AI-generated lessons, and Kubernetes-based execution infrastructure
are out of scope.

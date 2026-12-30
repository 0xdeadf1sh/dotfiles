---
name: subagent-machine-limits
description: >-
  Run several sub-agents on a live desktop without eating its CPU, RAM or the orchestrator's
  context. Read BEFORE launching more than one sub-agent, a workflow, or any agent that runs
  builds, test suites, headless browsers or renders. Covers foreground versus background commands
  and wake-up notices, one-at-a-time locks for heavy programs, CPU pinning, RAM checks, what goes
  in every agent brief, and cleaning up leftover processes.
---

# Sub-agents on a shared machine

The user works on this machine while agents run. Uncapped agents have used every core, 13 GB of
swap and a dozen browser processes at once. Set the limits before the first launch, not after a
complaint.

## Foreground or background

How a sub-agent runs a long command decides who pays for the wait.

| Mode | What happens | Cost |
| --- | --- | --- |
| Foreground | One tool call blocks until the command returns | The command's output, once. No notices |
| Background | The agent starts it, ends its turn, and is woken by a notice | One notice per stop in the agent's context, the orchestrator's context and on the user's screen |

- Tell agents to run checks in the foreground with a long timeout (up to 600000 ms).
- A foreground call that outlives its timeout falls back to the background and sends one notice.
  Split long checks so each fits: one test group, one lesson, one page per call.
- Background is right only for a run that cannot fit in 10 minutes (a long test suite, a bake).
  Then the agent waits for the notice and does not poll.
- Pipe long output through `tail` so only the result enters the context.
- A notice costs about 200 tokens. A few are harmless; dozens from several waiting agents are
  noise for the user.

## One at a time: locks

Some programs are too heavy to run twice. Serialize them across every agent with `flock` on a
lock file. It needs no code change and works across worktrees.

```bash
flock /tmp/<project>-browser.lock nice -n 10 node tools/check.mjs
flock /tmp/<project>-render.lock blender -b ...
```

- Headless browsers: one browser is 15 to 20 processes and 1 to 2 GB. Four at once exhausted a
  15 GB machine. One lock for every script that opens one.
- Renders, emulators, large link steps: one lock each.
- The lock file is empty, so `/tmp` is fine for it even where `/tmp` is RAM-backed.
- A lock makes waits longer, so pair it with the foreground rule and small units of work.
- For "at most N at a time", use N lock files and take the first free one. A small wrapper does
  it: loop over `/tmp/<project>-<kind>.<i>.lock`, `flock -n` each on its own file descriptor,
  `exec` the command on the first that succeeds (the descriptor is inherited, so the slot is
  held until the command exits), and sleep and retry when all are busy. The user sets N.
- When N programs each use many threads, cap the threads too (`blender -t 4`, `-j 4`), or N
  slots still fill every core.
- Write the lock rule into the project's agent rules (its `CLAUDE.md`), not only into briefs.

## CPU

- Cap build tools: `cargo ... -j N`, `make -jN`, `nice -n 10` on everything heavy. With K
  agents building at once, give each about `allowed cores / K` jobs.
- Hard cap for the whole session: pin the Claude process and its descendants to a set of cores.
  Children inherit the mask, so every agent and build stays inside it.

```bash
taskset -a -cp <first>-<last> <claude pid>   # e.g. 16-31 for the upper half of 32
```

  Redo this each session. Check `lscpu -e` first: on hybrid CPUs choose which cores to give up.
- Count heavy agents, not agents. Writers and designers that only read and edit files cost
  almost nothing. Agents that compile, test or drive a browser are the ones to limit.

## RAM

- Check before a launch wave and when the user reports slowness: `free -m`, then
  `ps -eo pid,ppid,rss,etimes,args --sort=-rss | head`.
- Each worktree with its own build directory costs disk and compile memory. Stagger agents that
  build the same large crate or project.
- Never write captures, browser profiles or renders to a RAM-backed `/tmp`.

## Every agent brief says

1. Its worktree, branch and port. Never the main checkout or the live dev server's port.
2. The limits in force: the `nice` and `-j` values, the lock commands, "run checks in the
   foreground, one unit per call".
3. That the user is at the machine now, if they are.
4. To stop every process it started before reporting, by pid.

A brief is the only context a new agent has. A rule that is not in the brief or the project's
agent rules will not be followed.

## When the user reports a problem

1. Measure first: `free -m`, the process list, and which agent owns each heavy process (follow
   `ppid`).
2. Fix the cause with a rule (lock, cap, foreground), and send it to every running agent.
3. Stop only processes this session started, by pid. Runs started before a new rule can be
   stopped and rerun under it. Never touch the user's own programs, such as their browser.
4. Say what was found, what was stopped and what now prevents it.

## After a wave

- Look for leftovers: dev servers, browsers, test binaries still running with no agent behind
  them. Stop the ones this session started.
- Remove merged worktrees; their build directories are large.

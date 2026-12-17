# Background code for DSH

Local integration for DSH 0.2.2 and 0.3. It connects `run_code` calls to DSH's native
job registry without replacing sandbox policy, approval, nested tool dispatch, or
the code interpreter. Since DSH 0.2.2 every PTC executor owns its own `run_code`
transport, so the integration listens on the shared `tools/execute` waterfall
instead of wrapping one process-wide transport, which DSH no longer exposes.

Calls that finish within 1.5 seconds return normally. Longer calls return
`result.job_id` on 0.2 or a JSON acknowledgement with `job_id` in the output
logs on 0.3. The same execution continues once in the background. The native
`tool-jobs` completion notice reaches the owning agent, and wakes an idle agent
subject to its configured consecutive-wake budget (three by default).
`job_output` collects the result; `job_kill` cancels it. Short calls leave no jobs
in the registry. Final retained output is capped at 32,000 UTF-8 bytes.

On persistent PTC runtimes a second program from the same agent waits for the
first program to settle, even after a background hand-off. Cancelling a waiting
call removes it without running its code. Other agents and nonpersistent
runtimes can continue in parallel.

A handed-off program outlives the step that started it, and DSH 0.2.2 is not built
for that in two ways the integration works around:

- DSH freezes an execution when its result is delivered, and for a handed-off call
  that is the acknowledgement. The tool body and the timeout policy still restore
  `exec.signal` when they finish, and on the frozen object that threw `Cannot assign
  to read only property 'signal'`: every job failed at its end and lost its result.
  The integration makes `signal` an accessor before the body runs, and a frozen
  accessor keeps its setter.
- DSH closes a step's tool set when the step ends, and a closed set shows no tools,
  so every tool a program called after that failed as `unknown tool` (a hub search
  started after the hand-off, for example). The program gets the set its step
  admitted, kept past the step: it shows what the step admitted at the program's
  start, less anything since unregistered or replaced.

The default code deadline becomes ten minutes, capped by the runtime maximum.
Explicit `timeoutMs` is preserved. These are process-local jobs: restarting DSH
or disposing the owning agent cancels them. This is not a durable scheduler.

## Local installation

Add this entry to the active profile's `cordis.patch.yml`, adjusting the path:

```yaml
- insert:
    - id: neoxider-background-code
      name: D:/Git/neoxider-agent-deck/integrations/dsh-background-code/index.js
```

The profile must load `tools`, `ptcRuntime`, `jobs`, `systemPrompt`, and the native
`tool-jobs` controller with completion delivery set to `wakeup`. With profile
`patchReload: live`, the entry loads without restarting the server. Installation
applies to subsequent calls; already-running calls cannot be detached retroactively.

Removing the entry restores normal foreground execution. Keep this source
directory present while the entry is installed. No runtime `node_modules` files
are modified. Recheck integration compatibility after DSH upgrades: the
`tools/execute` execution shape is DSH's current runtime API. Install once at
profile root, where the listener sees every agent's top-level `run_code`; this is
not a per-agent preset.

To load edited source without restarting the server, delete the entry, let the
profile reload, then add it back under a new URL, for example
`'file:///D:/Git/neoxider-agent-deck/integrations/dsh-background-code/index.js?v=2'`.
Node caches the module by URL, and changing only an entry's `name` does not
re-create its plugin. A module the entry imports keeps its first-loaded copy until
the server restarts.

Run `npm test` from the Deck repository, or `node --test
integrations/dsh-background-code/background-run.test.mjs` for focused coverage.

## The chat log between turns

PTC writes a `tool/ptc-dispatch-start` and a `tool/ptc-dispatch` event into the chat's log for each tool call a `run_code` program makes, and DSH 0.2.2 refuses to load a log holding one outside a turn. A program handed off to the background outlives its turn, so the integration wraps that session's `append` (`gateDispatchLog`): dispatch events that arrive while no turn is open are held and written, in order, right after the next `turn/start`. A chat that never gets another turn simply never receives them.

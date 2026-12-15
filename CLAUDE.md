# CLAUDE.md

@AGENTS.md

## Claude Code specific notes

- Run Gradle on the host through the Makefile (`make test-kotlin`, `make shared-js`) so `KONAN_DATA_DIR` points at `.konan/`. Run web commands in the container (`make test-web`, `make typecheck-web`), not with the host's Node.
- After Kotlin changes, run `make test-kotlin`. After `server` or `shared` changes, run `make test-api` (in the api container; don't run `:server:test` on the host). It restarts the `api` service afterwards: a Gradle build in that container can rewrite `shared-jvm.jar` under the running server, which then fails with `NoClassDefFoundError` (500s on create and update) until restarted. After a change that no test run picks up, run `docker compose restart api` yourself. After changes to `shared`'s JS surface, also run `make shared-js` and `make typecheck-web test-web`. After iOS or `presentation` changes, run `make ios-test` (builds, then runs the unit, UI, and accessibility-audit tests on the simulator; `make ios-build` only builds).
- Before committing, run `make check` (and `make ios-check` when `ios/`, `presentation`, or `shared`'s public API changed). Fix formatting with `make format-kotlin` / `make format-web` / `make format-ios` instead of by hand.
- Read the installed Remix docs (`web/node_modules/remix/INDEX.md`) before using a Remix API; Remix 3 is not Remix 2 or React Router.

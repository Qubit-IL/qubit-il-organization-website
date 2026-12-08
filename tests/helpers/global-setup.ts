import { execFileSync } from "node:child_process";
import type { TestProject } from "vitest/node";

const name = `qubit-test-pg-${process.pid}`;

/** A fresh Postgres container per test run, removed afterwards. Needs Docker running. */
export default async function setup(project: TestProject) {
  execFileSync("docker", [
    "run", "-d", "--rm", "--name", name,
    "-e", "POSTGRES_PASSWORD=test", "-e", "POSTGRES_DB=test",
    "-p", "127.0.0.1::5432", "postgres:17-alpine",
  ]);
  const port = execFileSync("docker", ["port", name, "5432"]).toString().trim().split(":").pop();
  for (let i = 0; i < 60; i++) {
    try {
      execFileSync("docker", ["exec", name, "pg_isready", "-U", "postgres", "-d", "test"], { stdio: "ignore" });
      // pg_isready can pass during the image's init restart; a real query confirms it's up.
      execFileSync("docker", ["exec", name, "psql", "-U", "postgres", "-d", "test", "-c", "select 1"], { stdio: "ignore" });
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  project.provide("databaseUrl", `postgres://postgres:test@127.0.0.1:${port}/test`);
  return () => execFileSync("docker", ["rm", "-f", name], { stdio: "ignore" });
}

declare module "vitest" {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

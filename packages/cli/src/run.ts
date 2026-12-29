export type Output = {
  out: (text: string) => void;
  err: (text: string) => void;
};

// Placeholder: `validate`, `effects` and `preview` aren't implemented yet.
const USAGE = `Usage: wix-animate <command>

No commands are available yet.`;

/** Runs the CLI and returns its exit code. */
export function run(args: string[], { out, err }: Output): number {
  const [command] = args;

  if (command === undefined || command === '--help' || command === '-h') {
    out(USAGE);
    return 0;
  }

  err(`wix-animate: unknown command "${command}"\n\n${USAGE}`);
  return 2;
}

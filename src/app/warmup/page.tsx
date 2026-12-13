import Link from "next/link";

export default function Warmup() {
  return (
    <div className="card mx-auto max-w-xl">
      <h1 className="page">🌅 Morning warm-up (30 min)</h1>
      <ol className="list-decimal space-y-3 pl-5">
        <li>
          Rewrite the 20 characters on paper (meaning-only prompts). <Link className="btn btn-sm ml-2" href="/writing?test=paper">✍️ Write all 20</Link>
        </li>
        <li>
          Read the Traps list once, slowly. <Link className="btn btn-sm ml-2" href="/traps">📋 Traps</Link>
        </li>
        <li>
          Say your self-intro aloud once. <Link className="btn btn-sm ml-2" href="/oral">🗣️ Oral</Link>
        </li>
      </ol>
      <p className="muted mt-4 text-sm">Then eat breakfast and go. You&apos;re ready. 加油!</p>
    </div>
  );
}

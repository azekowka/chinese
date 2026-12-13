import Link from "next/link";

export default function HelpPage() {
  return (
    <div className="space-y-4">
      <h1 className="page">❓ Help</h1>
      <section className="card space-y-2">
        <h2 className="font-bold">Setup</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            Copy the downloaded Blackboard files into <code>courseware/</code> (keep the subfolder names). If they are in a Google Drive folder
            shared as &quot;Anyone with the link&quot;, <code>npm run fetch-courseware -- &quot;&lt;folder link&gt;&quot;</code> downloads them for you.
          </li>
          <li>
            <code>npm install</code>, then <code>npm run ingest</code>, then <code>npm run dev</code>, then open http://localhost:3000 in Chrome.
          </li>
          <li>
            After adding or replacing any courseware file, run <code>npm run ingest</code> again.
          </li>
          <li>
            Phone (optional): <code>npm run dev -- -H 0.0.0.0</code>, then open <code>http://&lt;laptop IP&gt;:3000</code> on a phone on the same Wi-Fi.
          </li>
          <li>If audio doesn&apos;t work: install a Chinese (Simplified) voice (see the banner), or use Chrome.</li>
          <li>
            Recommended order tonight: follow the <Link className="underline" href="/">Home → Tonight&apos;s Plan</Link> buttons.
          </li>
        </ol>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Answering without a Chinese keyboard</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Tap options or word tiles. Draw characters with mouse/finger.</li>
          <li>
            Type pinyin with tone numbers: <code>ni3 hao3</code> → nǐ hǎo, <code>lv4</code> or <code>lu:4</code> → lǜ, neutral tone = no number or 5.
          </li>
        </ul>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Keyboard shortcuts (laptop)</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Space: flip card / play audio</li>
          <li>1–4: choose an option</li>
          <li>Enter: check / next</li>
          <li>← →: previous / next slide in the slide viewer</li>
        </ul>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Where things come from</h2>
        <p>
          All Chinese is from the teacher&apos;s final-review sheets. 📖 Source opens the matching slide in your courseware; 🎙️ teacher audio plays the
          recording from the slide when one matches. English for some listening/grammar sentences is app-written and labelled. Data doubts are listed in{" "}
          <code>DATA_REVIEW.md</code>; nothing was changed silently.
        </p>
      </section>
    </div>
  );
}

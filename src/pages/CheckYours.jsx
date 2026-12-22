import local from 'virtual:local';
import { Link } from 'react-router';
import { inWords } from '../ansi.js';
import Command from '../components/Command.jsx';
import Meta from '../components/Meta.jsx';
import Terminal from '../components/Terminal.jsx';
import { IMAGE } from '../localGuide.js';

const { screens, commands, files } = local;

const SECTIONS = {
  before: 'Before you start',
  get: 'Get the image',
  check: 'Check your project',
  results: 'Read the result',
  example: 'Start from an example',
  options: 'Options and exit codes',
  problems: 'If something goes wrong',
  limits: 'What it can’t do',
};
const Heading = ({ id }) => <h2 id={id}>{SECTIONS[id]}</h2>;

export default function CheckYours() {
  return (
    <>
      <Meta title="Check your own Rattle project" about="Run the checker behind rattle.run on your own computer. One Docker image builds every part of your project with its proofs on, without internet." path="/check-yours" />
      <div className="hero yours"><div className="wide">
        <div>
          <h1>Check your own project</h1>
          <p>The checker behind this site is a Docker image. Run it in your project’s folder, and it builds every part with its proofs on. Your code never leaves your computer.</p>
          <p className="start"><a className="button" href="#get">Get the image</a></p>
        </div>
        <Terminal command={commands.unix.code} text={screens.proved.text} label="Checking a project, which comes out as proved" />
      </div></div>

      <div className="wide manual">
        <nav aria-label="On this page"><h2>On this page</h2><ul>{Object.entries(SECTIONS).map(([id, title]) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ul></nav>

        <article>
          <Heading id="before" />
          <p>You need <a href="https://docs.docker.com/get-started/get-docker/">Docker</a>, version 23 or newer. You don’t need Rattle, Bazel or Rust, since the image has them.</p>
          <div className="scroll"><table>
            <thead><tr><th>Computer</th><th>Does it work?</th><th>What to know</th></tr></thead>
            <tbody>
              <tr><td>Linux, Intel or AMD</td><td>Yes</td><td>The processor needs AVX2, which most have had since about 2015.</td></tr>
              <tr><td>Mac with Apple silicon</td><td>Yes, but slower</td><td>It runs through Rosetta. In Docker Desktop, turn on “Use Rosetta for x86_64/amd64 emulation on Apple Silicon” in the settings.</td></tr>
              <tr><td>Windows</td><td>Not tried yet</td><td>It should work in Docker Desktop with WSL 2, but we haven’t tested it.</td></tr>
            </tbody>
          </table></div>
          <p>Give Docker at least 4 GB of memory, and more for a big project. Keep about 15 GB of disk space free on Linux, or 30 GB on a Mac.</p>

          <Heading id="get" />
          <p>You do this once. It downloads about 2.4 GB, and takes 10.5 GB once it’s unpacked.</p>
          <Command name="Terminal" label="the download command" {...commands.pull} />

          <Heading id="check" />
          <p>Open a terminal in your project’s folder, the one with <code>MODULE.bazel</code> or <code>BUILD.bazel</code> in it, and run this:</p>
          <Command name="macOS and Linux" label="the command for macOS and Linux" {...commands.unix} />
          <Command name="Windows, in PowerShell" label="the command for Windows" {...commands.windows} />
          <dl className="flags">
            <div><dt><code>--network none</code></dt><dd>Gives the check no internet, so your code can’t be sent anywhere.</dd></div>
            <div><dt><code>-v "$PWD:/src:ro"</code></dt><dd>Shows it this folder, read-only. It works on a copy and can’t change your files.</dd></div>
            <div><dt><code>--rm</code></dt><dd>Deletes the container when the check ends.</dd></div>
            <div><dt><code>-t</code></dt><dd>Shows progress and colors. Leave it out in scripts.</dd></div>
          </dl>
          <p>Each check starts from nothing, so even a small one takes a while. Our example took {inWords(screens.fast.seconds)} on a 16-core server and {inWords(screens.mac.seconds)} on a MacBook Pro with an M1 Pro. Press Ctrl+C to stop.</p>

          <Heading id="results" />
          <p>Results mean the same as on this site, because the same rules decide them. <Link to="/how">How we check</Link> explains each one.</p>

          <h3 className="proved">Proved</h3>
          <p>Every program and library built with its proofs on, and nothing was assumed.</p>
          <Terminal text={screens.proved.text} label="A proved project" />

          <h3 className="failed">Failed</h3>
          <p>At least one part didn’t build with its proofs on. Under the list, you see what Rattle said about it.</p>
          <Terminal text={screens.failed.text} label="A project that failed" />
          <p>This is the example below without its <code>if</code>. Read the message like this:</p>
          <dl className="flags">
            <div><dt><code>--&gt; src/main.rt:2:1</code></dt><dd>The function that Rattle couldn’t prove.</dd></div>
            <div><dt><code>goal overflow_sub-balance, line 5</code></dt><dd>What it couldn’t show, and where. Here, the subtraction on line 5 can go below zero.</dd></div>
            <div><dt><code>args.amount ≤ args.balance.old</code></dt><dd>What would have to be true: nobody takes out more than there is. The code has to check that, or require it.</dd></div>
            <div><dt><code>balance.old = 0, amount = 1</code></dt><dd>An example that breaks it: taking 1 out of an empty account.</dd></div>
          </dl>

          <h3 className="partial">Partly proved</h3>
          <p>Something passed, but not everything is covered. The reasons are at the end. Here, a second program has <code>proved = False</code> in its build file.</p>
          <Terminal text={screens.partly.text} label="A project that is partly proved" />

          <h3>Couldn’t check</h3>
          <p>The build stopped for a reason that isn’t about your proofs. This one asks for a library that the image doesn’t have.</p>
          <Terminal text={screens.download.text} label="A project that couldn’t be checked" />

          <Heading id="example" />
          <p>No project yet? Put these three files in an empty folder and check it. It’s an account that can’t be overdrawn.</p>
          {files.map((it) => <Command key={it.path} name={it.path} code={it.code} colors={it.colors} />)}
          <p>The checker adds a <code>MODULE.bazel</code> if there is none. The <Link to="/learn">guide</Link> explains the code, from the first promise on.</p>

          <Heading id="options" />
          <p>Options go at the end of the command, after the image’s name.</p>
          <dl className="flags">
            <div><dt><code>--strict</code></dt><dd>Exits with 1 unless the result is “Proved”.</dd></div>
            <div><dt><code>--json</code></dt><dd>Prints the result as JSON, for other programs to read.</dd></div>
            <div><dt><code>--verbose</code></dt><dd>Prints everything that the build says.</dd></div>
            <div><dt><code>--help</code></dt><dd>Lists these options.</dd></div>
          </dl>
          <p>The exit code tells a script how it went:</p>
          <div className="scroll"><table>
            <thead><tr><th>Code</th><th>Meaning</th></tr></thead>
            <tbody>
              <tr><td><code>0</code></td><td>Nothing failed. With <code>--strict</code>, everything is proved.</td></tr>
              <tr><td><code>1</code></td><td>A part failed. With <code>--strict</code>, it can also be partly proved or have no proofs.</td></tr>
              <tr><td><code>2</code></td><td>It couldn’t check the project.</td></tr>
            </tbody>
          </table></div>
          <p>This is what <code>--json</code> prints for the example:</p>
          <Terminal text={screens.json.text} label="The result as JSON" />

          <Heading id="problems" />
          <h3>“There’s no project here to check.”</h3>
          <p>The folder is empty, or the <code>-v</code> part is missing. Open the terminal in your project’s folder and run the whole command again.</p>
          <Terminal text={screens.empty.text} label="What it prints without a project" />
          <h3>“The checker isn’t allowed to read your project.”</h3>
          <p>On Linux, the checker runs as a user of its own. Let other users read the folder with <code>chmod -R o+rX .</code>, or check a copy of it.</p>
          <h3>“Couldn’t build”, or it stops before the end</h3>
          <p>Add <code>--verbose</code> to see why. The usual causes are too little memory for Docker, a full disk, or a library that needs a download.</p>
          <h3>Your disk is full</h3>
          <p>Remove the image with <code>docker image rm {IMAGE}</code>. You can download it again later.</p>

          <Heading id="limits" />
          <p><strong>It can’t download anything.</strong> A project that needs a library from GitHub, or Rust packages that Rattle doesn’t use itself, comes out as “Couldn’t check”. So does one that names its own Rust compiler.</p>
          <p><strong>It uses one version of Rattle,</strong> commit <a href={`https://github.com/anthropics/rattle/commit/${local.rattle}`}><code>{local.rattle.slice(0, 7)}</code></a>, whatever your project asks for. That is the version behind every result on this site.</p>
          <p><strong>It isn’t a safe place for strangers’ code.</strong> Building a project can run any code in it, and a container isn’t a perfect wall. Check projects that you don’t trust on a machine you can wipe.</p>
          <p><strong>“Proved” isn’t a security review.</strong> A proof covers only what the code promises. See <Link to="/how">what the results don’t mean</Link>.</p>
        </article>
      </div>
    </>
  );
}

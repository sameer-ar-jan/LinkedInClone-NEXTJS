import React, { useState } from "react";
import { people } from "./demoData";

const jobs = [
  [
    "Product Designer",
    "Summit · Islamabad · Hybrid",
    "Design trail maps and plan field tests with hikers in the Hunza Valley.",
  ],
  [
    "Frontend Engineer",
    "Orbit · Remote",
    "Build React dashboards and improve performance on low-end devices.",
  ],
  [
    "UX Researcher",
    "Fieldwork · Lahore",
    "Run interviews and turn findings into product experiments.",
  ],
];

export function Jobs({ data, patch }) {
  const [filter, setFilter] = useState("");
  const [saved, setSaved] = useState(false);
  const matching = jobs.filter(
    ([title, company]) =>
      (!saved || data.jobs?.[title]?.saved) &&
      [title, company].join(" ").toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <section>
      <h2>Jobs</h2>
      <input
        className="field"
        type="search"
        aria-label="Find jobs"
        placeholder="Job title, company or location"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <button
        className="topic"
        aria-pressed={saved}
        onClick={() => setSaved(!saved)}
      >
        {saved ? "Show all jobs" : "View saved jobs"}
      </button>
      <small>Applications are simulated and stay on this device.</small>
      {matching.map(([title, company, description]) => {
        const job = data.jobs?.[title] || {};
        const change = (delta) =>
          patch({ jobs: { ...data.jobs, [title]: { ...job, ...delta } } });
        return (
          <div className="row" key={title}>
            <strong>{title}</strong>
            <small>{company}</small>
            <p>{description}</p>
            <button
              className="primary"
              onClick={() => change({ applied: !job.applied })}
            >
              {job.applied ? "Withdraw application" : "Apply in demo"}
            </button>
            <button onClick={() => change({ saved: !job.saved })}>
              {job.saved ? "Unsave job" : "Save job"}
            </button>
          </div>
        );
      })}
      {!matching.length && <p>No matching jobs.</p>}
    </section>
  );
}

export function Messages({
  data,
  patch,
  recipient,
  setRecipient,
  shared,
  clear,
}) {
  const thread = data.messages?.[recipient] || [];
  return (
    <section>
      <h2>Messaging</h2>
      <small>Demo conversations stay in this browser.</small>
      <select
        className="field"
        aria-label="Recipient"
        value={recipient}
        onChange={(e) => setRecipient(Number(e.target.value))}
      >
        {people.slice(1).map(([name], i) => (
          <option value={i + 1} key={name}>
            {name}
          </option>
        ))}
      </select>
      <div aria-live="polite" className="discussion">
        <p>
          <strong>{people[recipient][0]}</strong>
          <br />
          {
            [
              "",
              "Are you coming to Design Week?",
              "How did the dashboard launch go?",
              "Want to compare interview notes?",
            ][recipient]
          }
        </p>
        {thread.map((body, i) => (
          <p key={i}>
            <strong>You</strong>
            <br />
            {body}
          </p>
        ))}
      </div>
      {shared && (
        <blockquote>
          {shared}
          <button onClick={clear}>Remove post</button>
        </blockquote>
      )}
      <form
        key={recipient}
        onSubmit={(e) => {
          e.preventDefault();
          const body = [shared, e.target.elements.message.value.trim()]
            .filter(Boolean)
            .join("\n\n");
          if (!body) return;
          patch({
            messages: { ...data.messages, [recipient]: [...thread, body] },
          });
          clear();
          e.target.reset();
        }}
      >
        <textarea
          name="message"
          aria-label="Message"
          placeholder="Write a message"
          maxLength={2000}
        />
        <button className="primary">Send</button>
      </form>
    </section>
  );
}

export function ProfileForm({ profile, save, signup = false }) {
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        const { name, role } = e.target.elements;
        if (name.value.trim() && role.value.trim())
          save([name.value.trim(), role.value.trim(), people[0][2]]);
      }}
    >
      <label>
        Full name
        <input
          required
          name="name"
          maxLength={50}
          defaultValue={profile?.[0]}
        />
      </label>
      <label>
        Headline
        <input
          required
          name="role"
          maxLength={90}
          defaultValue={profile?.[1]}
        />
      </label>
      <button className="primary">
        {signup ? "Create demo profile" : "Save profile"}
      </button>
    </form>
  );
}

export function Welcome({ profile, enter }) {
  const [register, toggle] = useState(false);
  return (
    <div className="demo welcome">
      <section>
        <img width="42" alt="LinkedIn clone" src="/in.svg" />
        <h2>Welcome to the demo</h2>
        <p>
          This browser has one shared workspace. Creating a profile changes the
          name on existing activity. Use fictional details.
        </p>
        {register ? (
          <ProfileForm signup save={enter} />
        ) : (
          <button className="primary" onClick={() => enter(profile)}>
            Sign in as {profile[0]}
          </button>
        )}
        <button className="topic" onClick={() => toggle(!register)}>
          {register ? "Back to sign in" : "Register"}
        </button>
      </section>
    </div>
  );
}

export function Composer({ publish }) {
  const [kind, setKind] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const media = ["Photo", "Video"].includes(kind);
  return (
    <section>
      <form
        className="composer"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const { body, title, date, file } = form.elements;
          if (!body.value.trim()) return;
          const post = {
            text: body.value.trim(),
            kind,
            title: title?.value.trim(),
            date: date?.value,
          };
          if (media) {
            const item = file.files[0];
            if (
              !item.type.startsWith(kind === "Photo" ? "image/" : "video/") ||
              item.size > 2000000
            ) {
              setError("Choose a matching file up to 2 MB.");
              return;
            }
            setBusy(true);
            try {
              post.media = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(item);
              });
            } catch {
              setError("Cannot read file.");
              return;
            } finally {
              setBusy(false);
            }
          }
          publish(post);
          form.reset();
          setKind("");
          setError("");
        }}
      >
        {media && (
          <input
            key={kind}
            aria-label={kind}
            type="file"
            name="file"
            required
            accept={kind === "Photo" ? "image/*" : "video/*"}
          />
        )}
        {media && <small>Choose a file up to 2 MB and add a caption.</small>}
        {["Event", "Write article"].includes(kind) && (
          <input
            className="field"
            name="title"
            aria-label="Title"
            required
            placeholder="Title"
            maxLength={120}
          />
        )}
        {kind === "Event" && (
          <input
            className="field"
            type="date"
            name="date"
            aria-label="Event date"
            required
          />
        )}
        <textarea
          name="body"
          rows={kind === "Write article" ? 6 : 2}
          aria-label="Post text"
          placeholder={media ? "Add a caption" : "Start a post"}
          maxLength={10000}
          required
        />
        <div className="tools">
          {["Photo", "Video", "Event", "Write article"].map((label) => (
            <button
              disabled={busy}
              type="button"
              key={label}
              aria-pressed={kind === label}
              onClick={() => {
                setKind(kind === label ? "" : label);
                setError("");
              }}
            >
              {label}
            </button>
          ))}
          <button className="primary" disabled={busy}>
            Post
          </button>
        </div>
        {error && <small role="alert">{error}</small>}
      </form>
    </section>
  );
}

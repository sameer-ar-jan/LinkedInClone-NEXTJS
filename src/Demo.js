import React, { useState, useEffect } from "react";
import Home from "@material-ui/icons/Home";
import Group from "@material-ui/icons/Group";
import Search from "@material-ui/icons/Search";
import Like from "@material-ui/icons/ThumbUpAltOutlined";
import Chat from "@material-ui/icons/ChatOutlined";
import Bookmark from "@material-ui/icons/BookmarkBorder";
import Saved from "@material-ui/icons/Bookmark";
import { people, sample } from "./demoData";
import "./Demo.css";

import Work from "@material-ui/icons/Work";
import Bell from "@material-ui/icons/Notifications";
import Account from "@material-ui/icons/AccountCircle";
import { Composer, Jobs, Messages, ProfileForm, Welcome } from "./Sections";

const Directory = React.createContext({});
const key = "linkedin-demo-v1";
function readDemo() {
  try {
    return JSON.parse(localStorage.getItem(key)) || sample;
  } catch {
    return sample;
  }
}

function Person({ id }) {
  const { members, visit } = React.useContext(Directory);
  const [name, role, color] = members[id];
  return (
    <div className="person">
      <span style={{ background: color }} aria-hidden="true">
        {name.split(" ").map((part) => part[0])}
      </span>
      <div>
        <button className="name" onClick={() => visit(id)}>
          {name}
        </button>
        <small>{role}</small>
      </div>
    </div>
  );
}

function Entry({ submit }) {
  const [value, setValue] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim()) return;
        submit(value.trim());
        setValue("");
      }}
    >
      <textarea
        rows={1}
        aria-label="Comment text"
        placeholder="Add a comment"
        maxLength={3000}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button className="primary" disabled={!value.trim()}>
        Comment
      </button>
    </form>
  );
}

function Story({ post, update, navigate }) {
  const { members, send, publish } = React.useContext(Directory);
  const [open, setOpen] = useState(false);
  const { author, text, time, tag, likes, liked, saved, comments } = post;
  return (
    <article>
      <div className="line">
        <Person id={author} />
        <small>{time} · Public</small>
      </div>
      {post.title && <h2>{post.title}</h2>}
      {post.date && <time>{post.date}</time>}
      <p>{text}</p>
      {post.media &&
        (post.kind === "Photo" ? (
          <img className="poster" alt={text} src={post.media} />
        ) : (
          <video className="poster" controls src={post.media} />
        ))}
      {post.date && (
        <button
          className="topic"
          onClick={() => update({ going: !post.going })}
        >
          {post.going ? "Cancel attendance" : "Attend event"}
        </button>
      )}
      {tag && (
        <button className="topic" onClick={() => navigate("Home", "#" + tag)}>
          #{tag}
        </button>
      )}
      {post.id === 1 && (
        <img
          className="poster"
          src="/summit.svg"
          alt="Summit Design Week, Hunza Valley, 18–20 June 2027"
        />
      )}
      <div className="line counts">
        <span>
          {likes + Number(!!liked)}{" "}
          {likes + Number(!!liked) === 1 ? "reaction" : "reactions"}
        </span>
        <button onClick={() => setOpen(!open)}>
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </button>
      </div>
      <div className="actions">
        <button
          aria-pressed={!!liked}
          onClick={() => update({ liked: !liked })}
        >
          <Like />
          Like
        </button>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          <Chat />
          Comment
        </button>
        <button
          aria-pressed={!!saved}
          onClick={() => update({ saved: !saved })}
        >
          {saved ? <Saved /> : <Bookmark />}
          {saved ? "Saved" : "Save"}
        </button>
        <button
          onClick={() =>
            publish({
              text:
                "Shared from " +
                members[author][0] +
                "\n" +
                [post.title, post.text].filter(Boolean).join("\n"),
              kind: post.kind,
              media: post.media,
              date: post.date,
            })
          }
        >
          Share
        </button>
        <button
          onClick={() =>
            send(
              1,
              members[author][0] +
                ": " +
                [post.title, text].filter(Boolean).join("\n"),
            )
          }
        >
          Send
        </button>
      </div>
      {open && (
        <div className="discussion">
          <Entry
            submit={(value) => update({ comments: [[0, value], ...comments] })}
          />
          {comments.map(([id, body], i) => (
            <p key={i}>
              <strong>{members[id][0]}</strong>
              <br />
              {body}
            </p>
          ))}
        </div>
      )}
    </article>
  );
}

export default function Demo() {
  const [data, setData] = useState(readDemo);
  const [temporary, setTemporary] = useState(false);
  const [session, setSession] = useState(0);
  const [page, setPage] = useState("Home");
  const [query, setQuery] = useState("");
  const { posts, connections } = data;
  const [recipient, setRecipient] = useState(1);
  const [shared, setShared] = useState("");
  const [member, setMember] = useState(0);
  const members = [data.profile || people[0], ...people.slice(1)];
  const patch = (delta) => setData((current) => ({ ...current, ...delta }));
  function visit(id) {
    setMember(id);
    navigate("Me");
  }
  function send(id, text = "") {
    navigate("Messaging");
    setRecipient(id);
    setShared(text);
  }
  function publish(post) {
    setData((current) => ({
      ...current,
      posts: [
        {
          id: Date.now(),
          author: 0,
          time: "Just now",
          likes: 0,
          comments: [],
          ...post,
        },
        ...current.posts,
      ],
    }));
    navigate("Home");
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }, [data]);

  function navigate(next, search = "") {
    setShared("");
    setPage(next);
    setQuery(search);
    window.scrollTo(0, 0);
  }

  function network(id) {
    const connected = connections.includes(id);
    return (
      <div className="contact" key={id}>
        <Person id={id} />
        <button
          className="outline"
          aria-pressed={connected}
          onClick={() =>
            setData({
              ...data,
              connections: connected
                ? connections.filter((item) => item !== id)
                : [...connections, id],
            })
          }
        >
          {connected ? "Disconnect" : "+ Connect"}
        </button>
      </div>
    );
  }

  const visible = posts.filter(
    (post) =>
      (page !== "Saved" || post.saved) &&
      [
        ...members[post.author].slice(0, 2),
        post.title,
        post.text,
        post.tag ? "#" + post.tag : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  if (data.signedOut)
    return (
      <Welcome
        profile={members[0]}
        enter={(profile) => {
          patch({ profile, signedOut: false });
          navigate("Home");
        }}
      />
    );
  const news = [
    "Design Week heads to Hunza",
    "Speeding up React dashboards",
    "Rethinking interviews",
  ];
  return (
    <Directory.Provider value={{ members, visit, send, publish }}>
      <div className="demo">
        <header>
          <div className="bar">
            <img src="/in.svg" alt="LinkedIn clone" width="38" />
            <label>
              <Search />
              <input
                type="search"
                aria-label="Search posts"
                placeholder="Search posts or authors"
                value={query}
                onChange={(event) => navigate("Home", event.target.value)}
              />
            </label>
            <nav>
              {[
                ["Home", Home],
                ["My Network", Group],
                ["Jobs", Work],
                ["Messaging", Chat],
                ["Notifications", Bell],
                ["Me", Account],
                ["Saved", Saved],
              ].map(([title, Icon]) => (
                <button
                  key={title}
                  aria-current={page === title ? "page" : undefined}
                  onClick={() => (title === "Me" ? visit(0) : navigate(title))}
                >
                  <Icon />
                  {title}
                </button>
              ))}
            </nav>
            <button
              className="reset"
              onClick={() => {
                if (window.confirm("Discard all local demo changes?")) {
                  setData(sample);
                  navigate("Home");
                  setSession(session + 1);
                }
              }}
            >
              Reset demo
            </button>
          </div>
        </header>
        <main key={session}>
          <aside>
            <section className="profile">
              <Person id={0} />
              <button onClick={() => navigate("My Network")}>
                Connections <b>{connections.length}</b>
              </button>
              <button onClick={() => navigate("Saved")}>
                Saved posts <b>{posts.filter((p) => p.saved).length}</b>
              </button>
            </section>
            <section>
              <h2>Topics</h2>
              {sample.posts.map(({ tag }) => (
                <button
                  className="topic"
                  key={tag}
                  onClick={() => navigate("Home", "#" + tag)}
                >
                  # {tag}
                </button>
              ))}
            </section>
          </aside>
          <div>
            {temporary && (
              <section>
                Browser storage unavailable. Changes will last until refresh.
              </section>
            )}
            {page === "Jobs" ? (
              <Jobs data={data} patch={patch} />
            ) : page === "Messaging" ? (
              <Messages
                {...{ data, patch, recipient, setRecipient, shared }}
                clear={() => setShared("")}
              />
            ) : page === "Notifications" ? (
              <section>
                <h2>Notifications</h2>
                <button className="topic" onClick={() => patch({ read: true })}>
                  {data.read ? "All caught up" : "Mark all as read"}
                </button>
                {sample.posts.map(({ author, tag }, i) => (
                  <button
                    className="notice"
                    key={tag}
                    onClick={() => {
                      patch({ read: true });
                      navigate("Home", "#" + tag);
                    }}
                  >
                    {!data.read && "● "}
                    {members[author][0]} posted about {news[i]}
                  </button>
                ))}
              </section>
            ) : page === "Me" ? (
              <>
                <section className="profile">
                  <Person id={member} />
                  {member === 0 ? (
                    <button onClick={() => patch({ signedOut: true })}>
                      Sign out
                    </button>
                  ) : (
                    <button onClick={() => send(member)}>Message</button>
                  )}
                </section>
                {member === 0 && (
                  <section>
                    <h2>Edit profile</h2>
                    <ProfileForm
                      profile={members[0]}
                      save={(profile) => {
                        patch({ profile });
                        navigate("Home");
                      }}
                    />
                  </section>
                )}
                <section>
                  <h2>Activity</h2>
                  {posts
                    .filter((p) => p.author === member)
                    .map((p) => (
                      <p key={p.id}>{p.title || p.text}</p>
                    ))}
                  {!posts.some((p) => p.author === member) && (
                    <p>No posts yet.</p>
                  )}
                </section>
              </>
            ) : page === "My Network" ? (
              <section>
                <h2>My Network · {connections.length} connected</h2>
                {[1, 2, 3].map(network)}
              </section>
            ) : (
              <>
                {page === "Home" && !query && <Composer publish={publish} />}
                <h2 className="divider">
                  {query
                    ? "Search results"
                    : page === "Home"
                      ? "Latest posts"
                      : "Saved posts"}
                </h2>
                {visible.map((post) => (
                  <Story
                    key={post.id}
                    post={post}
                    navigate={navigate}
                    update={(patch) =>
                      setData({
                        ...data,
                        posts: posts.map((p) =>
                          p === post ? { ...p, ...patch } : p,
                        ),
                      })
                    }
                  />
                ))}
                {!visible.length && (
                  <section>
                    {query ? "No posts found." : "Save a post to read it here."}
                    <button className="topic" onClick={() => navigate("Home")}>
                      Back to feed
                    </button>
                  </section>
                )}
              </>
            )}
          </div>
          <aside>
            {page !== "My Network" && (
              <section>
                <h2>People you may know</h2>
                {[1, 2, 3].map(network)}
              </section>
            )}
            <section>
              <h2>LinkedIn News</h2>
              {news.map((headline, i) => (
                <button
                  key={headline}
                  className="notice"
                  onClick={() => navigate("Home", "#" + sample.posts[i].tag)}
                >
                  {headline}
                </button>
              ))}
            </section>
            <small>LinkedIn clone · Local demo</small>
          </aside>
        </main>
      </div>
    </Directory.Provider>
  );
}

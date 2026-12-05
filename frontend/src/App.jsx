import { useEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  apiRequest,
  apiUrl,
  BATCHES,
  BRANCHES,
  SEMESTERS,
} from "./api.js";

const FEATURES = [
  {
    number: "01",
    title: "Syllabus, by semester",
    body: "Find the subjects attached to your branch and semester using the Atlas curriculum.",
    meta: "Branch · semester",
  },
  {
    number: "02",
    title: "Unit-wise resources",
    body: "Open the units for a subject and access the PDF files shared for each one.",
    meta: "Units · PDFs",
  },
  {
    number: "03",
    title: "Topics to revise",
    body: "Review topic lists and open the linked videos when a unit includes them.",
    meta: "Topics · video links",
  },
  {
    number: "04",
    title: "A personal dashboard",
    body: "Keep your semester subjects and their available learning material in one view.",
    meta: "Student account",
  },
];

const ELECTIVES_BY_SEMESTER = {
  5: {
    pce: [
      "Pattern recognition",
      "Ethics in AI",
      "Digital Logic and Computer Organization",
      "Advanced Machine Learning",
      "Blockchain Technology",
      "Data Visualization",
      "Big Data Analytics",
    ],
    oae: [
      "3D-Printing Technologies",
      "Mobile Application Development",
      "Analysis and Design of Algorithms",
      "Software Engineering",
      "Internet of Things",
    ],
  },
  6: {
    pce: [
      "Predictive Analytics",
      "Microprocessors",
      "Parallel Computing",
      "Web Technologies",
      "Software Project Management",
      "Human Computer Interface",
      "Advanced Optimization Techniques",
      "Genetic Algorithms",
      "Meta-heuristic Algorithms",
      "Natural Language Processing",
      "Fuzzy Logic",
    ],
    oae: [
      "Operations Management",
      "Metaverse",
      "Industry 4.0",
      "Supply Chain Management",
      "Software Project Management",
      "Modeling and Simulation",
      "Database Management Systems",
      "Introduction to Robotics",
    ],
  },
  7: {
    pce: [
      "Embedded Systems",
      "Recommender systems",
      "Quantum Computing",
      "Cyber Physical Systems",
      "Network Security and Cryptography",
      "Social Media Analytics",
      "Time Series Analysis and Forecasting",
      "Semantic Web",
      "Software Testing",
      "Web Intelligence",
      "E-Commerce",
      "Compiler Design",
      "Introduction to Large Language Models",
    ],
    oae: [
      "Software Metrics",
      "Introduction to Electric Vehicle",
      "Web Development",
      "Modern Manufacturing Processes",
      "Personal Finance",
      "Automobile Engineering",
      "Introduction to smart materials",
      "Cloud Dew Edge Fog(CDEF) Computing",
      "Social Media Analytics",
      "Natural Language Processing",
    ],
  },
};

const ELECTIVE_SELECTION_COUNTS = {
  5: { pce: 1, oae: 1 },
  6: { pce: 2, oae: 2 },
  7: { pce: 2, oae: 2 },
};

function normalizeSubjectName(name) {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function getMatchingOffering(subject, branch, semester, batch) {
  return subject.offering?.find(
    (offering) =>
      offering.branch === branch &&
      String(offering.semester) === String(semester) &&
      String(offering.batch) === String(batch),
  );
}

function Header({ dashboard = false, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/">
          IPU Atlas
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {dashboard ? (
            <a href="#subjects">My subjects</a>
          ) : (
            <>
              <a href="#resources">Resources</a>
              <a href="#how-it-works">How it works</a>
            </>
          )}
        </nav>
        <div className="header-actions">
          {dashboard ? (
            <button
              className="button button-outline button-small"
              type="button"
              onClick={onLogout}
            >
              Log out
            </button>
          ) : (
            <>
              <Link className="button button-outline button-small" to="/login">
                Log in
              </Link>
              <Link className="button button-dark button-small" to="/signup">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-copy">
          <strong className="serif">IPU Atlas</strong>
          <p>
            An independent student project. Not affiliated with or endorsed by
            Guru Gobind Singh Indraprastha University. Confirm the latest
            syllabus with official university notices.
          </p>
          <small>© 2026 IPU Atlas</small>
        </div>
        <nav aria-label="Footer navigation">
          <a href="#resources">Resources</a>
          <a href="#top">Back to top</a>
        </nav>
      </div>
    </footer>
  );
}

function Cubes() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="ambient-cube cube-one" />
      <span className="ambient-cube cube-two" />
      <span className="ambient-cube cube-three" />
      <span className="ambient-cube cube-four" />
    </div>
  );
}

function BookIllustration() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 400 320"
      role="img"
      aria-label="Open book, graduation cap, and study materials"
    >
      <line x1="40" y1="274" x2="360" y2="274" stroke="#CFC4B9" />
      <rect
        x="104"
        y="244"
        width="192"
        height="30"
        rx="3"
        fill="#FBF8F4"
        stroke="#CFC4B9"
      />
      <rect x="104" y="244" width="14" height="30" rx="3" fill="#1B1816" />
      <line x1="132" y1="259" x2="280" y2="259" stroke="#CFC4B9" />
      <rect
        x="122"
        y="216"
        width="158"
        height="28"
        rx="3"
        fill="#FBF8F4"
        stroke="#CFC4B9"
      />
      <rect x="122" y="216" width="14" height="28" rx="3" fill="#8A8178" />
      <line x1="148" y1="230" x2="264" y2="230" stroke="#CFC4B9" />
      <path
        d="M200 124 Q150 108 96 122 L96 180 Q150 166 200 182 Z"
        fill="#FBF8F4"
        stroke="#1B1816"
        strokeWidth="1.5"
      />
      <path
        d="M200 124 Q250 108 304 122 L304 180 Q250 166 200 182 Z"
        fill="#FBF8F4"
        stroke="#1B1816"
        strokeWidth="1.5"
      />
      <g stroke="#CFC4B9" strokeWidth="2" strokeLinecap="round">
        <line x1="114" y1="138" x2="182" y2="144" />
        <line x1="114" y1="150" x2="182" y2="156" />
        <line x1="114" y1="162" x2="160" y2="166" />
        <line x1="218" y1="144" x2="286" y2="138" />
        <line x1="218" y1="156" x2="286" y2="150" />
        <line x1="218" y1="166" x2="264" y2="162" />
      </g>
      <path d="M200 52 L244 70 L200 88 L156 70 Z" fill="#1B1816" />
      <path
        d="M176 80 L176 96 Q200 108 224 96 L224 80"
        fill="none"
        stroke="#1B1816"
        strokeWidth="2"
      />
      <path d="M244 70 L244 94" stroke="#8A8178" strokeWidth="2" />
      <circle cx="244" cy="97" r="3" fill="#8A8178" />
      <rect
        x="300"
        y="170"
        width="64"
        height="82"
        rx="4"
        fill="#FBF8F4"
        stroke="#CFC4B9"
        transform="rotate(6 332 211)"
      />
      <g
        transform="rotate(6 332 211)"
        stroke="#CFC4B9"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <line x1="310" y1="188" x2="352" y2="188" />
        <line x1="310" y1="200" x2="344" y2="200" />
        <line x1="310" y1="212" x2="352" y2="212" />
        <path
          d="M312 232 L319 239 L334 223"
          fill="none"
          stroke="#1B1816"
          strokeWidth="2.5"
        />
      </g>
      <rect
        x="36"
        y="86"
        width="92"
        height="28"
        rx="4"
        fill="none"
        stroke="#1B1816"
      />
      <text
        x="82"
        y="105"
        textAnchor="middle"
        fontSize="14"
        fill="#1B1816"
      >
        CIC-209
      </text>
      <rect
        x="52"
        y="214"
        width="54"
        height="22"
        rx="4"
        fill="none"
        stroke="#CFC4B9"
      />
      <text
        x="79"
        y="230"
        textAnchor="middle"
        fontSize="12"
        fill="#5C554F"
      >
        Sem 3
      </text>
    </svg>
  );
}

function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">Welcome to IPU Atlas</p>
            <h1 className="serif">
              Every semester’s study material, in one place.
            </h1>
            <p className="hero-description">
              IPU Atlas organises your branch’s subjects, unit PDFs and topic
              resources in one student dashboard. Sign in, choose a semester,
              and get straight to your study material.
            </p>
            <div className="hero-actions">
              <Link className="button button-dark" to="/login">
                Open student dashboard
              </Link>
              <Link className="button button-outline button-paper" to="/signup">
                Create student account
              </Link>
            </div>
            <p className="hero-note">
              For GGSIPU students · Branches: AI-ML, IIOT, AI-DS and AR
            </p>
          </div>
          <div className="art-wrap">
            <BookIllustration />
          </div>
        </section>

        <section id="resources" className="section-rule">
          <div className="shell section">
            <p className="eyebrow">Resources</p>
            <h2 className="serif">Your course material, organised</h2>
            <p className="section-intro">
              A focused home for the resources available through your Atlas
              account.
            </p>
            <div className="feature-grid">
              {FEATURES.map((feature) => (
                <article className="feature-card" key={feature.number}>
                  <span className="card-number">{feature.number}</span>
                  <h3 className="serif">{feature.title}</h3>
                  <p>{feature.body}</p>
                  <div className="card-meta">{feature.meta}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="section-rule">
          <div className="shell section">
            <p className="eyebrow">How it works</p>
            <h2 className="serif">Built around your semester</h2>
            <div className="steps-grid">
              <article>
                <span className="card-number">01</span>
                <h3 className="serif">Create your account</h3>
                <p>
                  Add your enrollment number and select your branch and current
                  semester.
                </p>
              </article>
              <article>
                <span className="card-number">02</span>
                <h3 className="serif">Pick a subject</h3>
                <p>
                  Your dashboard loads the curriculum subjects available for
                  your branch and selected semester.
                </p>
              </article>
              <article>
                <span className="card-number">03</span>
                <h3 className="serif">Study by unit</h3>
                <p>
                  Open a unit to find attached PDFs, topic lists and any linked
                  video resources.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Field({ label, id, ...props }) {
  return (
    <label className="form-field" htmlFor={id}>
      <span>{label}</span>
      <input id={id} {...props} />
    </label>
  );
}

function SelectField({ label, id, options, ...props }) {
  return (
    <label className="form-field" htmlFor={id}>
      <span>{label}</span>
      <select id={id} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function AuthPage({ signup = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const formData = new FormData(event.currentTarget);

    try {
      if (signup) {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: formData.get("name").trim(),
            email: formData.get("email").trim(),
            password: formData.get("password"),
            enrollmentNo: formData.get("enrollmentNo").trim(),
            branch: formData.get("branch"),
            semester: Number(formData.get("semester")),
            batch: formData.get("batch").trim(),
          }),
        });
        setMessage(
          "Account created. Check your email for the verification link, then log in.",
        );
      } else {
        const identifier = formData.get("identifier").trim();
        const credentials = identifier.includes("@")
          ? { email: identifier }
          : { enrollmentNo: identifier };
        await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            ...credentials,
            password: formData.get("password"),
          }),
        });
        navigate("/dashboard", { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const requestedSemester = Number(searchParams.get("semester")) || 1;

  return (
    <>
      <Header />
      <main className="auth-main" id="top">
        <section className="auth-card">
          <Link className="back-link" to="/">
            ← Back to IPU Atlas
          </Link>
          <p className="eyebrow">{signup ? "Get started" : "Student access"}</p>
          <h1 className="serif">
            {signup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="auth-intro">
            {signup
              ? "Set up your student profile to see the resources for your semester."
              : "Log in to open your semester dashboard."}
          </p>
          <form className="auth-form" onSubmit={submit}>
            {signup ? (
              <>
                <Field
                  id="name"
                  name="name"
                  label="Full name"
                  autoComplete="name"
                  required
                />
                <Field
                  id="email"
                  name="email"
                  label="College email"
                  type="email"
                  autoComplete="email"
                  required
                />
                <Field
                  id="enrollmentNo"
                  name="enrollmentNo"
                  label="Enrollment number"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                />
                <div className="form-row">
                  <SelectField
                    id="branch"
                    name="branch"
                    label="Branch"
                    defaultValue={BRANCHES[0]}
                    options={BRANCHES.map((branch) => ({
                      value: branch,
                      label: branch,
                    }))}
                  />
                  <SelectField
                    id="semester"
                    name="semester"
                    label="Semester"
                    defaultValue={
                      SEMESTERS.includes(requestedSemester)
                        ? requestedSemester
                        : 1
                    }
                    options={SEMESTERS.map((semester) => ({
                      value: semester,
                      label: `Semester ${semester}`,
                    }))}
                  />
                </div>
                <SelectField
                  id="batch"
                  name="batch"
                  label="Batch"
                  defaultValue={BATCHES[0]}
                  options={BATCHES.map((batch) => ({
                    value: batch,
                    label: batch,
                  }))}
                />
              </>
            ) : (
              <Field
                id="identifier"
                name="identifier"
                label="Email or enrollment number"
                autoComplete="username"
                required
              />
            )}
            <Field
              id="password"
              name="password"
              label="Password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 6 : undefined}
              required
            />
            {error && <p className="notice notice-error">{error}</p>}
            {message && <p className="notice notice-success">{message}</p>}
            <button className="button button-dark button-full" disabled={busy}>
              {busy
                ? "Please wait…"
                : signup
                  ? "Create student account"
                  : "Log in"}
            </button>
          </form>
          {!signup && (
            <a className="google-link" href={apiUrl("/auth/google")}>
              Continue with Google
            </a>
          )}
          <p className="auth-switch">
            {signup ? "Already registered?" : "New to IPU Atlas?"}{" "}
            <Link to={signup ? "/login" : "/signup"}>
              {signup ? "Log in" : "Sign up"}
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

function CompleteProfile() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      await apiRequest("/auth/complete-profile", {
        method: "PATCH",
        body: JSON.stringify({
          enrollmentNo: formData.get("enrollmentNo").trim(),
          branch: formData.get("branch"),
          semester: Number(formData.get("semester")),
          batch: formData.get("batch").trim(),
        }),
      });
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header />
      <main className="auth-main">
        <section className="auth-card">
          <Link className="back-link" to="/">
            ← Back to IPU Atlas
          </Link>
          <p className="eyebrow">One last step</p>
          <h1 className="serif">Complete your student profile</h1>
          <p className="auth-intro">
            Add your enrollment number, branch, semester and batch to load the
            right curriculum.
          </p>
          <form className="auth-form" onSubmit={submit}>
            <Field
              id="enrollmentNo"
              name="enrollmentNo"
              label="Enrollment number"
              inputMode="numeric"
              required
            />
            <SelectField
              id="branch"
              name="branch"
              label="Branch"
              defaultValue={BRANCHES[0]}
              options={BRANCHES.map((branch) => ({
                value: branch,
                label: branch,
              }))}
            />
            <SelectField
              id="semester"
              name="semester"
              label="Semester"
              defaultValue={1}
              options={SEMESTERS.map((semester) => ({
                value: semester,
                label: `Semester ${semester}`,
              }))}
            />
            <SelectField
              id="batch"
              name="batch"
              label="Batch"
              defaultValue={BATCHES[0]}
              options={BATCHES.map((batch) => ({
                value: batch,
                label: batch,
              }))}
            />
            {error && <p className="notice notice-error">{error}</p>}
            <button className="button button-dark button-full" disabled={busy}>
              {busy ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </>
  );
}

function ResourceList({ units, subjectId, openUnitId, onToggle, topicState }) {
  if (units.length === 0) {
    return <p className="muted empty-inline">No units have been added yet.</p>;
  }

  return (
    <div className="unit-list">
      {units.map((unit, index) => {
        const isOpen = unit._id === openUnitId;
        const state = topicState[unit._id] || {};
        return (
          <article className={`unit-item ${isOpen ? "unit-open" : ""}`} key={unit._id}>
            <button
              className="unit-toggle"
              type="button"
              aria-expanded={isOpen}
              onClick={() => onToggle(unit, subjectId)}
            >
              <span>
                <span className="unit-kicker">
                  Unit {unit.unitNumber || index + 1}
                </span>
                <strong>{unit.title}</strong>
              </span>
              <span className="unit-chevron" aria-hidden="true">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <div className="unit-content">
                {unit.pdfs?.length > 0 && (
                  <div className="resource-block">
                    <p className="resource-label">PDF resources</p>
                    <ul className="resource-links">
                      {unit.pdfs.map((pdf, pdfIndex) => (
                        <li key={pdf.public_id || pdf.pdfUrl || pdfIndex}>
                          <a
                            href={pdf.pdfUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span aria-hidden="true">↗</span>
                            {pdf.fileName || `Open PDF ${pdfIndex + 1}`}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {state.loading && <p className="muted">Loading topics…</p>}
                {state.error && (
                  <p className="notice notice-error compact">{state.error}</p>
                )}
                {!state.loading && !state.error && state.topics?.length > 0 && (
                  <div className="resource-block">
                    <p className="resource-label">Topics</p>
                    <ul className="topic-list">
                      {state.topics.map((topic) => (
                        <li key={topic._id}>
                          <span>{topic.title}</span>
                          {topic.YouTubeUrl && (
                            <a
                              className="video-link"
                              href={topic.YouTubeUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Watch video ↗
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {!unit.pdfs?.length && !state.loading && !state.error && !state.topics?.length && (
                  <p className="muted">
                    No PDFs or topics have been added for this unit yet.
                  </p>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function ElectiveSelectionDialog({
  semester,
  subjects,
  branch,
  batch,
  loading,
  selection,
  onChange,
  onCancel,
  onSave,
}) {
  const requirements = ELECTIVE_SELECTION_COUNTS[semester];
  const catalog = ELECTIVES_BY_SEMESTER[semester];
  const availableByName = new Map(
    subjects.map((subject) => [normalizeSubjectName(subject.name), subject]),
  );
  const complete = ["pce", "oae"].every(
    (category) => selection[category].length === requirements[category],
  );

  return (
    <div className="elective-backdrop">
      <section
        className="elective-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="elective-dialog-title"
      >
        <p className="eyebrow">Semester {semester} electives</p>
        <h2 className="serif" id="elective-dialog-title">
          Choose your subjects
        </h2>
        <p className="elective-intro">
          Choose {requirements.pce} PCE and {requirements.oae} OAE subject
          {requirements.oae > 1 ? "s" : ""} to show them with your core
          subjects.
          {semester === 6 && " Each selected PCE also includes its matching lab."}
        </p>
        <div className="elective-groups">
          {["pce", "oae"].map((category) => (
            <fieldset className="elective-group" key={category}>
              <legend>
                {category === "pce"
                  ? "Program Core Electives"
                  : "Open Area Electives"}{" "}
                ({requirements[category]} required)
              </legend>
              <div className="elective-options">
                {catalog[category].map((name) => {
                  const subject = availableByName.get(normalizeSubjectName(name));
                  const offering = subject
                    ? getMatchingOffering(subject, branch, semester, batch)
                    : undefined;
                  const isAvailable = Boolean(offering?.[category]);
                  const checked =
                    subject && selection[category].includes(subject._id);
                  const limitReached =
                    selection[category].length >= requirements[category];

                  return (
                    <label
                      className={`elective-option ${
                        isAvailable ? "" : "elective-option-unavailable"
                      }`}
                      key={name}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checked)}
                        disabled={
                          loading ||
                          !isAvailable ||
                          (!checked && limitReached)
                        }
                        onChange={(event) =>
                          onChange(category, subject._id, event.target.checked)
                        }
                      />
                      <span>
                        {name}
                        {!loading && !isAvailable && (
                          <small>Not offered for this branch, semester and batch</small>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="elective-count" aria-live="polite">
                Selected {selection[category].length} of{" "}
                {requirements[category]}
              </p>
            </fieldset>
          ))}
        </div>
        <p className="elective-count">
          Choices are enabled when their offerings are available for your
          branch, semester and batch.
        </p>
        <div className="elective-actions">
          <button
            className="button button-outline"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="button button-dark"
            type="button"
            disabled={loading || !complete}
            onClick={onSave}
          >
            Show selected subjects
          </button>
        </div>
      </section>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [semester, setSemester] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [unitsBySubject, setUnitsBySubject] = useState({});
  const [openSubjectId, setOpenSubjectId] = useState("");
  const [openUnitId, setOpenUnitId] = useState("");
  const [topicState, setTopicState] = useState({});
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [error, setError] = useState("");
  const [electiveDialogOpen, setElectiveDialogOpen] = useState(false);
  const [electiveSelections, setElectiveSelections] = useState({});
  const [electiveDraft, setElectiveDraft] = useState({ pce: [], oae: [] });

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        const profileSemester = profile.semester || 1;
        setSemester(profileSemester);
        if (ELECTIVE_SELECTION_COUNTS[profileSemester]) {
          setElectiveDraft(
            electiveSelections[profileSemester] || { pce: [], oae: [] },
          );
          setElectiveDialogOpen(true);
        }
        if (
          !profile.branch ||
          !profile.enrollmentNo ||
          !profile.semester ||
          !profile.batch
        ) {
          navigate("/complete-profile", { replace: true });
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) {
          navigate("/login", { replace: true });
        } else {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (!user?.branch) return undefined;
    let active = true;
    setLoadingSubjects(true);
    setError("");
    setOpenSubjectId("");
    setOpenUnitId("");
    setTopicState({});
    apiRequest(`/subject?semester=${semester}`)
      .then(async (result) => {
        const subjectList = Array.isArray(result) ? result : [];
        const unitEntries = await Promise.all(
          subjectList.map(async (subject) => {
            const units = await apiRequest(`/units/${subject._id}`);
            return [subject._id, Array.isArray(units) ? units : []];
          }),
        );
        if (active) {
          setSubjects(subjectList);
          setUnitsBySubject(Object.fromEntries(unitEntries));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingSubjects(false);
      });
    return () => {
      active = false;
    };
  }, [user, semester]);

  async function toggleUnit(unit, subjectId) {
    setOpenUnitId((current) => (current === unit._id ? "" : unit._id));
    if (topicState[unit._id]) return;
    setTopicState((current) => ({
      ...current,
      [unit._id]: { loading: true, topics: [] },
    }));
    try {
      const result = await apiRequest(
        `/topic/${subjectId}/${unit._id}?page=1&limit=100`,
      );
      setTopicState((current) => ({
        ...current,
        [unit._id]: {
          loading: false,
          topics: result?.docs || (Array.isArray(result) ? result : []),
        },
      }));
    } catch (requestError) {
      setTopicState((current) => ({
        ...current,
        [unit._id]: { loading: false, topics: [], error: requestError.message },
      }));
    }
  }

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST", body: "{}" });
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function changeSemester(nextSemester) {
    setSemester(nextSemester);
    if (ELECTIVE_SELECTION_COUNTS[nextSemester]) {
      setElectiveDraft(
        electiveSelections[nextSemester] || { pce: [], oae: [] },
      );
      setElectiveDialogOpen(true);
    } else {
      setElectiveDialogOpen(false);
    }
  }

  function updateElectiveDraft(category, subjectId, checked) {
    setElectiveDraft((current) => {
      const currentSelection = current[category];
      if (checked) {
        if (
          currentSelection.includes(subjectId) ||
          currentSelection.length >= ELECTIVE_SELECTION_COUNTS[semester][category]
        ) {
          return current;
        }
        return {
          ...current,
          [category]: [...currentSelection, subjectId],
        };
      }

      return {
        ...current,
        [category]: currentSelection.filter((id) => id !== subjectId),
      };
    });
  }

  function saveElectiveSelection() {
    setElectiveSelections((current) => ({
      ...current,
      [semester]: electiveDraft,
    }));
    setElectiveDialogOpen(false);
  }

  const selectedPceIds = new Set(electiveSelections[semester]?.pce || []);
  const selectedPceLabNames = new Set(
    subjects
      .filter((subject) => selectedPceIds.has(subject._id))
      .map((subject) => normalizeSubjectName(`${subject.name} Lab`)),
  );
  const selectedPceLabIds =
    semester === 6
      ? subjects
          .filter((subject) =>
            selectedPceLabNames.has(normalizeSubjectName(subject.name)),
          )
          .map((subject) => subject._id)
      : [];
  const selectedIds = new Set([
    ...selectedPceIds,
    ...(electiveSelections[semester]?.oae || []),
    ...selectedPceLabIds,
  ]);
  const electiveNames = new Set(
    [
      ...(ELECTIVES_BY_SEMESTER[semester]?.pce || []),
      ...(ELECTIVES_BY_SEMESTER[semester]?.oae || []),
      ...(semester === 6
        ? ELECTIVES_BY_SEMESTER[semester].pce.map((name) => `${name} Lab`)
        : []),
    ].map(normalizeSubjectName),
  );
  const visibleSubjects = subjects.filter((subject) => {
    const offering = getMatchingOffering(
      subject,
      user?.branch,
      semester,
      user?.batch,
    );
    const isElective =
      offering?.pce ||
      offering?.oae ||
      electiveNames.has(normalizeSubjectName(subject.name));
    return !isElective || selectedIds.has(subject._id);
  });
  const allUnits = visibleSubjects.flatMap(
    (subject) => unitsBySubject[subject._id] || [],
  );
  const pdfCount = allUnits.reduce((total, unit) => total + (unit.pdfs?.length || 0), 0);

  if (loadingProfile) {
    return (
      <>
        <Header />
        <main className="loading-view">Opening your dashboard…</main>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Header />
        <main className="dashboard shell">
          <div className="empty-state">
            <p className="serif">We couldn’t load your student profile.</p>
            <span>{error || "Please try again in a moment."}</span>
            <Link className="button button-dark" to="/login">
              Return to log in
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header dashboard onLogout={logout} />
      <main id="top" className="dashboard shell">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">Student dashboard</p>
            <h1 className="serif">Good to see you, {user?.name || "student"}.</h1>
            <p className="dashboard-subtitle">
              Your resources for {user?.branch} · Enrollment {user?.enrollmentNo}
            </p>
          </div>
          <button className="button button-outline" onClick={logout}>
            Log out
          </button>
        </div>

        <section className="dashboard-stats" aria-label="Semester summary">
          <div className="stat-card">
            <span className="stat-label">Your branch</span>
            <strong>{user?.branch || "—"}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Current semester</span>
            <SelectField
              id="dashboard-semester"
              label="Choose semester"
              aria-label="Choose semester"
              value={semester}
              onChange={(event) =>
                changeSemester(Number(event.target.value))
              }
              options={SEMESTERS.map((value) => ({
                value,
                label: `Semester ${value}`,
              }))}
            />
          </div>
          <div className="stat-card">
            <span className="stat-label">Subjects</span>
            <strong>{loadingSubjects ? "…" : visibleSubjects.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Units · PDFs</span>
            <strong>
              {loadingSubjects ? "…" : `${allUnits.length} · ${pdfCount}`}
            </strong>
          </div>
        </section>

        <section id="subjects" className="dashboard-subjects">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Curriculum</p>
              <h2 className="serif">Semester {semester} subjects</h2>
            </div>
            <span className="dashboard-branch">{user?.branch}</span>
          </div>
          {error && <p className="notice notice-error">{error}</p>}
          {loadingSubjects ? (
            <p className="muted loading-inline">Loading your subjects…</p>
          ) : visibleSubjects.length === 0 && !error ? (
            <div className="empty-state">
              <p className="serif">
                {subjects.length === 0
                  ? "No subjects have been added here yet."
                  : "No subjects match your current selection."}
              </p>
              <span>
                {subjects.length === 0
                  ? "There are currently no curriculum subjects for this branch and semester."
                  : "Your core subjects and selected electives will appear here."}
              </span>
            </div>
          ) : (
            <div className="subject-list">
              {visibleSubjects.map((subject) => {
                const units = unitsBySubject[subject._id] || [];
                const isOpen = openSubjectId === subject._id;
                const fileCount = units.reduce(
                  (count, unit) => count + (unit.pdfs?.length || 0),
                  0,
                );
                return (
                  <article className="subject-card" key={subject._id}>
                    <button
                      className="subject-toggle"
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setOpenSubjectId(isOpen ? "" : subject._id);
                        setOpenUnitId("");
                      }}
                    >
                      <span>
                        <span className="subject-kicker">
                          {user?.branch} · Semester {semester}
                        </span>
                        <strong>{subject.name}</strong>
                      </span>
                      <span className="subject-meta">
                        {units.length} units · {fileCount} PDFs
                        <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                      </span>
                    </button>
                    {isOpen && (
                      <div className="subject-content">
                        <ResourceList
                          units={units}
                          subjectId={subject._id}
                          openUnitId={openUnitId}
                          onToggle={toggleUnit}
                          topicState={topicState}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
      {electiveDialogOpen && ELECTIVE_SELECTION_COUNTS[semester] && (
        <ElectiveSelectionDialog
          semester={semester}
          subjects={subjects}
          branch={user.branch}
          batch={user.batch}
          loading={loadingSubjects}
          selection={electiveDraft}
          onChange={updateElectiveDraft}
          onCancel={() => setElectiveDialogOpen(false)}
          onSave={saveElectiveSelection}
        />
      )}
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <>
      <Cubes />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/signup" element={<AuthPage signup />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  );
}

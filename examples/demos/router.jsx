import { HashRouter, NavLink, Outlet, Routes, Route, useNavigate, useLocation, useParams } from "lilact";

const users = { ada: "Ada Lovelace", alan: "Alan Turing", grace: "Grace Hopper" };

function Home() {
  const { state } = useLocation();
  return <>
    <h2>Home</h2>
    <p className="soft">{state?.from ? `You came from ${state.from}.` : "Pick a page."}</p>
  </>;
}

function Users() {
  return <>
    <h2>Users</h2>
    <ul className="list">
      {Object.keys(users).map(id => <li key={id}><NavLink to={id} style={link}>{users[id]}</NavLink></li>)}
    </ul>
    <Outlet />
  </>;
}

function User() {
  const { id } = useParams();
  const navigate = useNavigate();

  if (!users[id]) return <p>There is no user named {id}.</p>;

  return <>
    <title>{users[id]}</title>
    <h3>{users[id]}</h3>
    <div className="row">
      <button onClick={() => navigate(-1)}>back</button>
      <button onClick={() => navigate("/", { state: { from: users[id] } })}>home, with a state</button>
    </div>
  </>;
}

function NotFound() {
  return <p>Nothing is at <code>/{useParams()["*"]}</code></p>;
}

const link = ({ isActive }) => ({ textDecoration: isActive ? "underline" : "none", textUnderlineOffset: "6px" });

export default function App() {
  return (
    <HashRouter>
      <nav className="row" style={{ gap: 20 }}>
        <NavLink to="/" end style={link}>home</NavLink>
        <NavLink to="/users" style={link}>users</NavLink>
        <NavLink to="/somewhere/else" style={link}>nowhere</NavLink>
      </nav>
      <hr />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/users" element={<Users />}>
          <Route index element={<p className="soft">Pick a user.</p>} />
          <Route path=":id" element={<User />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  );
}

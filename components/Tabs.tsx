export default function Tabs({ main }: { main: boolean }) {
  return <nav className="tabs">{main && <a href="/">Main vault</a>}<a href="/me">Personal</a><a href="/groups">Groups</a></nav>;
}

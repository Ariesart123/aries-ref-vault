export default function Tabs({ main }: { main: boolean }) {
  return <nav className="tabs"><a href="/home">Home</a><a href="/me">My videos</a>{main && <a href="/">Main vault</a>}</nav>;
}

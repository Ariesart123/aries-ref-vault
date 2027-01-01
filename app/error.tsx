"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <main><h1>The vault could not load</h1><p>Check the server logs for the cause.</p><button onClick={reset}>Try again</button></main>;
}

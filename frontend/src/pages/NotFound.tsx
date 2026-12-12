import { Link } from "react-router-dom";

export function NotFound() {
  return <main className="flex min-h-screen flex-col items-center justify-center gap-5">
    <img width="48" src="/logo.svg" alt="" />
    <h1>Page not found</h1>
    <Link to="/" className="primary">Back to dashboard</Link>
  </main>;
}

import { redirect } from "next/navigation"

// Middleware handles locale detection and redirect.
// This is a fallback in case middleware doesn't catch the root path.
export default function RootPage() {
  redirect("/uz")
}

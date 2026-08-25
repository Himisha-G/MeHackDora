import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/coloring')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/coloring"!</div>
}

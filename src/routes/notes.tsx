import { createFileRoute } from "@tanstack/react-router";
import NotesApp from "../components/notes/NotesApp";

export const Route = createFileRoute("/notes")({
  component: NotesApp,
});
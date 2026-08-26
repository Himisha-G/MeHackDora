import { ObjectId } from "mongodb";
import { getDb } from "./db.server";

export type Note = {
  _id?: string;
  title: string;
  body: string;
  color: string;
  isPinned: boolean;
  isArchived: boolean;
  isTrashed: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function serializeNote(note: any): Note {
  return {
    ...note,
    _id: note._id.toString(),
  };
}

export async function listNotes({
  search = "",
  archived = false,
  trashed = false,
}: {
  search?: string;
  archived?: boolean;
  trashed?: boolean;
}) {
  const db = await getDb();

  const query: any = {
    isArchived: archived,
    isTrashed: trashed,
  };

  if (search.trim()) {
    query.$or = [
      { title: { $regex: search.trim(), $options: "i" } },
      { body: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const notes = await db
    .collection("notes")
    .find(query)
    .sort({ isPinned: -1, updatedAt: -1 })
    .toArray();

  return notes.map(serializeNote);
}

export async function createNote(note: {
  title: string;
  body: string;
  color?: string;
}) {
  const db = await getDb();

  const now = new Date();

  const newNote = {
    title: note.title,
    body: note.body,
    color: note.color || "#f3e6c4",
    isPinned: false,
    isArchived: false,
    isTrashed: false,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection("notes").insertOne(newNote);

  return serializeNote({
    ...newNote,
    _id: result.insertedId,
  });
}

export async function updateNote(
  id: string,
  updates: Partial<
    Pick<
      Note,
      | "title"
      | "body"
      | "color"
      | "isPinned"
      | "isArchived"
      | "isTrashed"
    >
  >
) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid note ID");
  }

  const db = await getDb();

  const result = await db.collection("notes").findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    }
  );

  if (!result) {
    throw new Error("Note not found");
  }

  return serializeNote(result);
}

export async function deleteNote(id: string, hard = false) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid note ID");
  }

  const db = await getDb();

  const objectId = new ObjectId(id);

  if (hard) {
    const result = await db.collection("notes").deleteOne({
      _id: objectId,
    });

    if (result.deletedCount === 0) {
      throw new Error("Note not found");
    }

    return { success: true };
  }

  const result = await db.collection("notes").findOneAndUpdate(
    { _id: objectId },
    {
      $set: {
        isTrashed: true,
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    }
  );

  if (!result) {
    throw new Error("Note not found");
  }

  return serializeNote(result);
}
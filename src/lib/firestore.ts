import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from './firebase'

export type WithId<T> = T & { id: string }

export async function listDocs<T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<WithId<T>[]> {
  const ref = collection(db, collectionName)
  const q = constraints.length ? query(ref, ...constraints) : ref
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))
}

export async function listDocsOrdered<T>(
  collectionName: string,
  orderField?: string,
): Promise<WithId<T>[]> {
  try {
    if (orderField) {
      return await listDocs<T>(collectionName, orderBy(orderField))
    }
    return await listDocs<T>(collectionName)
  } catch {
    // If the order field is missing on some docs, fall back to unsorted.
    return await listDocs<T>(collectionName)
  }
}

export async function createDocIn<T extends Record<string, unknown>>(
  collectionName: string,
  data: T,
): Promise<string> {
  const ref = await addDoc(collection(db, collectionName), data)
  return ref.id
}

export async function updateDocIn<T extends Record<string, unknown>>(
  collectionName: string,
  id: string,
  data: Partial<T>,
): Promise<void> {
  await updateDoc(doc(db, collectionName, id), data as Record<string, unknown>)
}

export async function deleteDocIn(
  collectionName: string,
  id: string,
): Promise<void> {
  await deleteDoc(doc(db, collectionName, id))
}

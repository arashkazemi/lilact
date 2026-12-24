export interface Book {
  id: number;
  title: string;
  year?: number;
}

export type Action =
  | { type: "add"; title: string }
  | { type: "remove"; id: number };

export enum Order { Newest, Title }

export function reducer(books: Book[], action: Action): Book[] {
  if (action.type === "remove") return books.filter(book => book.id !== action.id);
  return [...books, { id: Date.now(), title: action.title }];
}

export function sort(books: Book[], order: Order): Book[] {
  return [...books].sort((a, b) =>
    order === Order.Title ? a.title.localeCompare(b.title) : b.id - a.id);
}

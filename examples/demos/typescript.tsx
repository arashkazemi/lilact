import { useReducer, useState, type FC } from "lilact";
import { Order, reducer, sort, type Book } from "./library.ts";

interface RowProps {
  book: Book;
  onRemove: (id: number) => void;
}

const Row: FC<RowProps> = ({ book, onRemove }) => (
  <li>
    <span>{book.title} <span className="soft">{book.year ?? "new"}</span></span>
    <button onClick={() => onRemove(book.id)}>remove</button>
  </li>
);

const start: Book[] = [
  { id: 1, title: "Flatland", year: 1884 },
  { id: 2, title: "Alice in Wonderland", year: 1865 },
];

export default function App() {
  const [books, dispatch] = useReducer(reducer, start);
  const [order, setOrder] = useState<Order>(Order.Newest);
  const [title, setTitle] = useState("");

  function add() {
    if (title.trim()) dispatch({ type: "add", title: title.trim() });
    setTitle("");
  }

  return (
    <div className="stack">
      <div className="row">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title of a book" />
        <button className="primary" onClick={add}>add</button>
        <button onClick={() => setOrder(order === Order.Title ? Order.Newest : Order.Title)}>
          sorted by {order === Order.Title ? "title" : "time"}
        </button>
      </div>
      <ul className="list">
        {sort(books, order).map(book => (
          <Row key={book.id} book={book} onRemove={id => dispatch({ type: "remove", id })} />
        ))}
      </ul>
    </div>
  );
}

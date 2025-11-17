const express = require("express");
const books = require("./booksdb.js");
let users = require("./auth_users.js").users;

const public_routes = express.Router();

/* ---------- USER REGISTRATION ---------- */

const isValid = (username) => {
  return users.filter((user) => user.username === username).length === 0;
};

public_routes.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (username && password) {
    if (isValid(username)) {
      users.push({ username, password });
      res.send("User successfully registered");
    } else {
      res.status(400).json({ message: "User already exists!" });
    }
  } else {
    res.status(400).json({ message: "Invalid input" });
  }
});

/* ---------- TASK 1 — Get all books ---------- */
public_routes.get("/books", (req, res) => {
  res.send(books);
});

/* ---------- TASK 2 — Get book by ISBN ---------- */
public_routes.get("/books/isbn/:isbn", (req, res) => {
  res.send(books[req.params.isbn]);
});

/* ---------- TASK 3 — Get books by Author (Promises) ---------- */
public_routes.get("/author/:author", (req, res) => {
  const author = req.params.author;

  new Promise((resolve, reject) => {
    let matchingBooks = [];

    for (let isbn in books) {
      if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
        matchingBooks.push({ isbn, ...books[isbn] });
      }
    }

    matchingBooks.length > 0
      ? resolve(matchingBooks)
      : reject("❌ No books found for this author!");
  })
    .then((booksFound) => res.status(200).json(booksFound))
    .catch((error) => res.status(404).json({ message: error }));
});

/* ---------- TASK 4 — Get books by Title ---------- */
public_routes.get("/books/title/:title", (req, res) => {
  const title = req.params.title;

  const result = Object.values(books).filter(
    (book) => book.title.toLowerCase() === title.toLowerCase()
  );

  res.send(result);
});

/* ---------- TASK 5 — Get reviews by ISBN ---------- */
public_routes.get("/books/review/:isbn", (req, res) => {
  if (books[req.params.isbn]) {
    return res.json(books[req.params.isbn].reviews);
  }
  res.status(404).json({ message: "❌ Book not found!" });
});

/* ---------- TASK 10 — Get all books (Async Callback) ---------- */
public_routes.get("/callback/books", (req, res) => {
  function getBooks(callback) {
    setTimeout(() => callback(null, books), 100);
  }

  getBooks((error, result) => {
    if (!error) return res.json(result);
    res.status(500).json({ message: "❌ Error fetching books" });
  });
});

/* ---------- PROMISE HELPERS ---------- */
function getBookByISBN(isbn) {
  return new Promise((resolve, reject) => {
    books[isbn] ? resolve(books[isbn]) : reject("Book not found");
  });
}

function getBookByAuthor(author) {
  return new Promise((resolve) => {
    const result = Object.values(books).filter(
      (b) => b.author.toLowerCase() === author.toLowerCase()
    );
    resolve(result);
  });
}

function getBookByTitle(title) {
  return new Promise((resolve) => {
    const result = Object.values(books).filter(
      (b) => b.title.toLowerCase() === title.toLowerCase()
    );
    resolve(result);
  });
}

/* ---------- TASK 11 — ISBN (Promise) ---------- */
public_routes.get("/promise/isbn/:isbn", (req, res) => {
  getBookByISBN(req.params.isbn)
    .then((book) => res.json(book))
    .catch((err) => res.status(404).json({ message: err }));
});

/* ---------- TASK 12 — Author (Promise) ---------- */
public_routes.get("/promise/author/:author", (req, res) => {
  getBookByAuthor(req.params.author).then((result) => res.json(result));
});

/* ---------- TASK 13 — Title (Promise) ---------- */
public_routes.get("/promise/title/:title", (req, res) => {
  getBookByTitle(req.params.title).then((result) => res.json(result));
});

module.exports.general = public_routes;

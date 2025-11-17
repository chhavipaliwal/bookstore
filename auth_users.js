const express = require("express");
const jwt = require("jsonwebtoken");
const books = require("./booksdb.js");

let users = [];
const regd_users = express.Router();

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "❌ Token missing!" });
  }

  jwt.verify(token, "mysecretkey", (err, user) => {
    if (err) {
      return res.status(403).json({ message: "❌ Invalid token!" });
    }

    req.user = user;
    next();
  });
};

// TASK 8 — Add/Modify Review
regd_users.put("/auth/review/:isbn", authenticateToken, (req, res) => {
  const isbn = req.params.isbn;
  const review = req.body.review;
  const username = req.user.username;

  // Check if book exists
  if (!books[isbn]) {
    return res.status(404).json({ message: "❌ Book not found!" });
  }

  // Check if review is provided
  if (!review) {
    return res.status(400).json({ message: "❌ Review text is required!" });
  }

  // Add or Update review by the logged-in user
  books[isbn].reviews[username] = review;

  return res.status(200).json({
    message: "✅ Review added/updated successfully!",
    reviews: books[isbn].reviews,
  });
});

// TASK 9 — Delete Review
regd_users.delete("/auth/review/:isbn", authenticateToken, (req, res) => {
  const isbn = req.params.isbn;
  const username = req.user.username;

  // Check if book exists
  if (!books[isbn]) {
    return res.status(404).json({ message: "❌ Book not found!" });
  }

  // Check if user has a review
  if (!books[isbn].reviews[username]) {
    return res.status(400).json({
      message: "❌ You have not reviewed this book yet!",
    });
  }

  // Delete user's review
  delete books[isbn].reviews[username];

  return res.status(200).json({
    message: "🗑️ Review deleted successfully!",
    reviews: books[isbn].reviews,
  });
});

module.exports.authenticated = regd_users;
module.exports.users = users;

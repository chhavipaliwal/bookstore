const express = require("express");
const public_routes = require("./general.js").general;
const regd_users = require("./auth_users.js").authenticated;
const app = express();

app.use(express.json());

// Public routes
app.use("/", public_routes);

// Authenticated routes
app.use("/customer", regd_users);

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

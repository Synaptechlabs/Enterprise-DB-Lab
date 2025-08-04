// init-mongo.js
db = connect("mongodb://localhost:27017/admin");
db.createUser({
  user: "admin",
  pwd: "secret",
  roles: [{ role: "root", db: "admin" }]
});
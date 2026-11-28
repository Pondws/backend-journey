import greet, { formatUser, isAdult } from "./utils.js";   // ⚠️ ต้องใส่ .js ด้วย

const user = { name: "Pond", age: 22, city: "Bangkok" };
console.log(greet(user.name));
console.log(formatUser(user), isAdult(user));
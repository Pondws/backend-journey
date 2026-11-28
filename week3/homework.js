const users = [
  { id: 1, name: "Pond", age: 22, city: "Bangkok", isActive: true },
  { id: 2, name: "Mint", age: 17, city: "Chiang Mai", isActive: true },
  { id: 3, name: "Boss", age: 30, city: "Bangkok", isActive: false },
  { id: 4, name: "Fah", age: 25, city: "Phuket", isActive: true },
];

const formatUser = (users) => {
  const result = users.map((u) => {
    const {
      name,
      age,
      city
    } = u
    return `${name} (${age}) - ${city}`
  })

  return result
}

console.log("1", users.map(u => u.name))
console.log("2", users.filter(u => u.isActive && u.age >= 18))
console.log("3", users.reduce((acc, curr) => (acc + curr.age)/users.length, 0))
console.log("4", users.find(u => u.id === 3))
console.log("5", formatUser(users))
console.log("6", users.reduce((acc, curr) => {
  acc[curr.city] = (acc[curr.city] || 0) + 1
  return acc
}, {}))
type User = {
  id: number
  name: string
  age: number
  city: City
  isActive: boolean
}

type City = "Bangkok" | "Chiang Mai" | "Phuket"

const users: User[] = [
  { id: 1, name: "Pond", age: 22, city: "Bangkok", isActive: true },
  { id: 2, name: "Mint", age: 17, city: "Chiang Mai", isActive: true },
  { id: 3, name: "Boss", age: 30, city: "Bangkok", isActive: false },
  { id: 4, name: "Fah", age: 25, city: "Phuket", isActive: true },
];

const formatUser = (user: User): string => {
  const {
    name,
    age,
    city
  } = user

  return `${name} (${age}) - ${city}`
}

const getActiveAdults = (users: User[]): User[] => {
  return users.filter((u) => u.isActive && u.age >= 18)
}

const getAverageAge = (users: User[]): number => {
  return users.reduce((acc, curr) => acc + curr.age, 0) / users.length
}

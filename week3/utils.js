// named export: export ได้หลายตัวต่อไฟล์ ⭐ นิยมใช้
export const formatUser = ({ name, age, city }) => `${name} (${age}) - ${city}`;
export const isAdult = (user) => user.age >= 18;

// default export: ได้ตัวเดียวต่อไฟล์
export default function greet(name) {
  return `Hello ${name}`;
}
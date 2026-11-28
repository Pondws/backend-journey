// สร้าง function จำลองการดึงข้อมูลจาก database
const getUserFromDB = (id) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id > 0) resolve({ id, name: "Pond" });
      else reject(new Error("Invalid id"));
    }, 1000);
  });

console.time("sequential");
await getUserFromDB(1);
await getUserFromDB(2);
await getUserFromDB(3);
console.timeEnd("sequential");      // ≈ 3000ms

console.time("parallel");
await Promise.all([getUserFromDB(1), getUserFromDB(2), getUserFromDB(3)]);
console.timeEnd("parallel");        // ≈ 1000ms

const getPost = async (id) => {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
  if (!res.ok) throw new Error(`Post not found: ${id}`);
  const { title } = await res.json();
  return { id, title }
}

try {
  console.log(await getPost(1))
  console.log(await getPost(99999))
} catch (error) {
  console.log("เกิดข้อผิดพลาด:", error.message);
}

const allPosts = await Promise.all([1, 2, 3, 4, 5].map(getPost));
console.log(allPosts.map((p) => p.title));

const allSettledPosts = await Promise.allSettled([1, 2, 99999, 4, 5].map(getPost));
console.log(
  allSettledPosts.map((p) =>
    p.status === "fulfilled" ? p.value.title : `❌ ${p.reason.message}`
  )
);

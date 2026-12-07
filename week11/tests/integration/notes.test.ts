import { describe, test, expect, beforeEach } from "vitest";
import { api, registerAndLogin } from "../helpers.ts";

describe("notes", () => {
  let pond: string;
  let mint: string;

  beforeEach(async () => {
    pond = await registerAndLogin("pond@example.com");
    mint = await registerAndLogin("mint@example.com");
  });

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  test("สร้างโน้ตได้ 201 และ done เป็น false แม้จะส่ง done: true มา", async () => {
    const res = await api().post("/notes").set(auth(pond)).send({ text: "hello", done: true, id: 999 });

    expect(res.status).toBe(201);
    expect(res.body.done).toBe(false);
    expect(res.body.id).not.toBe(999);
  });

  test("text ว่าง ได้ 400", async () => {
    const res = await api().post("/notes").set(auth(pond)).send({ text: "" })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe("Validation failed")
  })

  test("list เห็นเฉพาะโน้ตของตัวเอง", async () => {
    await api().post("/notes").set(auth(pond)).send({ text: "pond eiei" })
    await api().post("/notes").set(auth(mint)).send({ text: "mint eiei" })

    const res = await api().get("/notes").set(auth(pond))

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].text).toBe("pond eiei")
  })

  test("?done=true กรองเฉพาะที่เสร็จแล้ว", async () => {
    const a = await api().post("/notes").set(auth(pond)).send({ text: "เสร็จแล้ว" });
    await api().post("/notes").set(auth(pond)).send({ text: "ยังไม่เสร็จ" });
    await api().patch(`/notes/${a.body.id}`).set(auth(pond)).send({ done: true });

    const done = await api().get("/notes?done=true").set(auth(pond));
    const notDone = await api().get("/notes?done=false").set(auth(pond));

    expect(done.body).toHaveLength(1);
    expect(done.body[0].text).toBe("เสร็จแล้ว");
    expect(notDone.body).toHaveLength(1);
    expect(notDone.body[0].text).toBe("ยังไม่เสร็จ");
  });

  test("PATCH แล้วข้อมูลเปลี่ยนจริง", async () => {
    const created = await api().post("/notes").set(auth(pond)).send({ text: "เดิม" });
    const id = created.body.id;

    const res = await api().patch(`/notes/${id}`).set(auth(pond)).send({ text: "ใหม่", done: true });
    expect(res.status).toBe(200);

    const check = await api().get(`/notes/${id}`).set(auth(pond));
    expect(check.body.text).toBe("ใหม่");
    expect(check.body.done).toBe(true);
  });

  test("DELETE ได้ 204 แล้ว GET ซ้ำได้ 404", async () => {
    const created = await api().post("/notes").set(auth(pond)).send({ text: "จะถูกลบ" });
    const id = created.body.id;

    const res = await api().delete(`/notes/${id}`).set(auth(pond));
    expect(res.status).toBe(204);

    const check = await api().get(`/notes/${id}`).set(auth(pond));
    expect(check.status).toBe(404);
  });

  test("ครบ MAX_NOTES แล้วสร้างอีกได้ 409", async () => {
    for (let i = 1; i <= 3; i++) {
      const res = await api().post("/notes").set(auth(pond)).send({ text: `note ${i}` });
      expect(res.status).toBe(201);
    }

    const res = await api().post("/notes").set(auth(pond)).send({ text: "เกิน" });
    expect(res.status).toBe(409);
  });

  test("คนละ user ลิมิตแยกกัน", async () => {
    for (let i = 1; i <= 3; i++) {
      await api().post("/notes").set(auth(pond)).send({ text: `pond ${i}` });
    }

    const res = await api().post("/notes").set(auth(mint)).send({ text: "โน้ตแรกของ Mint" });
    expect(res.status).toBe(201);
  });

  describe("IDOR", () => {
    let pondNoteId: number;

    beforeEach(async () => {
      const created = await api().post("/notes").set(auth(pond)).send({ text: "ความลับของ Pond" });
      pondNoteId = created.body.id;
    });

    test("Mint GET โน้ตของ Pond ไม่ได้", async () => {
      const res = await api().get(`/notes/${pondNoteId}`).set(auth(mint));
      expect(res.status).toBe(404);
    });

    test("Mint PATCH ไม่ได้ และข้อมูลไม่เปลี่ยน", async () => {
      const res = await api().patch(`/notes/${pondNoteId}`).set(auth(mint)).send({ text: "hacked" });
      expect(res.status).toBe(404);

      const check = await api().get(`/notes/${pondNoteId}`).set(auth(pond));
      expect(check.body.text).toBe("ความลับของ Pond");
    });

    test("Mint DELETE ไม่ได้ และโน้ตยังอยู่", async () => {
      const res = await api().delete(`/notes/${pondNoteId}`).set(auth(mint));
      expect(res.status).toBe(404);

      const check = await api().get(`/notes/${pondNoteId}`).set(auth(pond));
      expect(check.status).toBe(200);
    });
  });
});
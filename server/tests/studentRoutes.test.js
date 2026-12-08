import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

function createMockPool() {
  let nextId = 1;
  const rows = [];

  return {
    async query(sql) {
      if (sql.includes("SELECT 1")) return [[{ ok: 1 }]];
      return [[]];
    },
    async execute(sql, params = []) {
      const q = sql.replace(/\s+/g, " ").trim();

      if (q.startsWith("INSERT INTO students")) {
        const [full_name, roll_number, email, phone, department, academic_year, cgpa] = params;
        if (rows.some((r) => r.roll_number === roll_number || r.email === email)) {
          const err = new Error("Duplicate entry");
          err.code = "ER_DUP_ENTRY";
          throw err;
        }
        const row = {
          id: nextId++,
          full_name,
          roll_number,
          email,
          phone,
          department,
          academic_year,
          cgpa,
        };
        rows.push(row);
        return [{ insertId: row.id }];
      }

      if (q.startsWith("SELECT * FROM students WHERE id = ?")) {
        return [rows.filter((r) => r.id === params[0])];
      }

      if (q.startsWith("SELECT * FROM students")) {
        let filtered = [...rows];
        let idx = 0;
        if (q.includes("full_name LIKE ?")) {
          const term = params[idx].replace(/%/g, "").toLowerCase();
          idx += 3;
          filtered = filtered.filter(
            (r) =>
              r.full_name.toLowerCase().includes(term) ||
              r.roll_number.toLowerCase().includes(term) ||
              r.email.toLowerCase().includes(term)
          );
        }
        if (q.includes("department = ?")) {
          const dept = params[idx++];
          filtered = filtered.filter((r) => r.department === dept);
        }
        if (q.includes("academic_year = ?")) {
          const yr = params[idx++];
          filtered = filtered.filter((r) => r.academic_year === yr);
        }
        return [filtered.sort((a, b) => b.id - a.id)];
      }

      if (q.startsWith("UPDATE students")) {
        const [full_name, roll_number, email, phone, department, academic_year, cgpa, id] = params;
        const target = rows.find((r) => r.id === id);
        if (!target) return [{ affectedRows: 0 }];
        if (rows.some((r) => r.id !== id && (r.roll_number === roll_number || r.email === email))) {
          const err = new Error("Duplicate entry");
          err.code = "ER_DUP_ENTRY";
          throw err;
        }
        Object.assign(target, {
          full_name,
          roll_number,
          email,
          phone,
          department,
          academic_year,
          cgpa,
        });
        return [{ affectedRows: 1 }];
      }

      if (q.startsWith("DELETE FROM students WHERE id = ?")) {
        const index = rows.findIndex((r) => r.id === params[0]);
        if (index === -1) return [{ affectedRows: 0 }];
        rows.splice(index, 1);
        return [{ affectedRows: 1 }];
      }

      throw new Error(`Unhandled SQL: ${q}`);
    },
  };
}

test("Full Stack API endpoints handle CRUD, search, and validation", async (t) => {
  const app = createApp(createMockPool());
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  t.after(() => server.close());

  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);

  const post = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Aayush Sharma",
      roll_number: "CS2025-33",
      email: "aayush.sharma3343@gmail.com",
      phone: "9876543210",
      department: "CSE",
      academic_year: "2nd Year",
      cgpa: 9.28,
    }),
  });
  assert.equal(post.status, 201);

  const search = await fetch(`${baseUrl}/api/students?search=Aayush&department=CSE`);
  const searchBody = await search.json();
  assert.equal(searchBody.count, 1);

  const put = await fetch(`${baseUrl}/api/students/1`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Aayush Sharma",
      roll_number: "CS2025-33",
      email: "aayush.sharma3343@gmail.com",
      phone: "9876543210",
      department: "CSE",
      academic_year: "2nd Year",
      cgpa: 9.4,
    }),
  });
  assert.equal(put.status, 200);

  const del = await fetch(`${baseUrl}/api/students/1`, { method: "DELETE" });
  assert.equal(del.status, 200);
});

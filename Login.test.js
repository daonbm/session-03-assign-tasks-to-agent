import test from "node:test";
import assert from "node:assert/strict";

// ================= LOGIC ĐĂNG NHẬP (NHIỀU NHÁNH) =================
export function createLoginService(delayMs = 50) {
  function validate({ email = "", password = "" } = {}) {
    if (!email.trim() || !password.trim()) {
      return {
        ok: false,
        code: "EMPTY_FIELDS",
        message: "Vui lòng nhập đầy đủ email và mật khẩu",
      };
    }
    if (!email.includes("@")) {
      return {
        ok: false,
        code: "INVALID_EMAIL",
        message: "Email không đúng định dạng",
      };
    }
    if (password.length < 6) {
      return {
        ok: false,
        code: "SHORT_PASSWORD",
        message: "Mật khẩu phải có ít nhất 6 ký tự",
      };
    }
    return { ok: true };
  }

  async function login({ email, password, onSuccess }) {
    const check = validate({ email, password });
    if (!check.ok) {
      return { success: false, ...check };
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));

    if (email === "admin@rikkei.edu.vn" && password === "123456") {
      const user = { email, role: "ADMIN" };
      if (typeof onSuccess === "function") onSuccess(user);
      return { success: true, message: "Đăng nhập thành công!", user };
    }

    return {
      success: false,
      code: "BAD_CREDENTIALS",
      message: "Sai tài khoản hoặc mật khẩu",
    };
  }

  return { validate, login };
}

// Optional: render giao diện DOM thuần nếu chạy trong trình duyệt
export function renderLoginPage(container, service = createLoginService(300)) {
  container.innerHTML = `
    <h2>Đăng nhập hệ thống</h2>
    <form id="login-form">
      <input id="email" type="email" placeholder="Nhập email..." />
      <input id="password" type="password" placeholder="Nhập mật khẩu..." />
      <button type="submit">Đăng nhập</button>
      <p id="message"></p>
    </form>
  `;
  const form = container.querySelector("#login-form");
  const msg = container.querySelector("#message");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = container.querySelector("#email").value;
    const password = container.querySelector("#password").value;
    const res = await service.login({ email, password });
    msg.textContent = res.message;
  });
}

// ================= UNIT TESTS (2 PASS, 4 FAIL) =================

// --- 2 TESTCASE ĐÚNG (PASS) ---
test("[PASS 1] Báo lỗi khi bỏ trống email và mật khẩu", async () => {
  const auth = createLoginService(10);
  const res = await auth.login({ email: "", password: "" });
  assert.equal(res.success, false);
  assert.equal(res.message, "Vui lòng nhập đầy đủ email và mật khẩu");
});

test("[PASS 2] Đăng nhập thành công với tài khoản đúng", async () => {
  const auth = createLoginService(10);
  let calledUser = null;
  const res = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123456",
    onSuccess: (u) => {
      calledUser = u;
    },
  });
  assert.equal(res.success, true);
  assert.equal(res.message, "Đăng nhập thành công!");
  assert.deepEqual(calledUser, { email: "admin@rikkei.edu.vn", role: "ADMIN" });
});

// --- 4 TESTCASE CỐ TÌNH SAI (FAIL) ---
test("[FAIL 1] Sai message khi sai tài khoản", async () => {
  const auth = createLoginService(10);
  const res = await auth.login({
    email: "wrong@rikkei.edu.vn",
    password: "123456",
  });
  assert.equal(res.message, "Sai tài khoản hoặc mật khẩu");
});

test("[FAIL 2] Sai rule độ dài mật khẩu (6 vs 8)", async () => {
  const auth = createLoginService(10);
  const res = await auth.login({ email: "a@b.com", password: "123" });
  assert.equal(res.message, "Mật khẩu phải có ít nhất 6 ký tự");
});

test("[FAIL 3] Sai role trả về khi đăng nhập thành công", async () => {
  const auth = createLoginService(10);
  const res = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123456",
  });
  assert.equal(res.user.role, "ADMIN");
});

test("[FAIL 4] Quên await promise bất đồng bộ", async () => {
  const auth = createLoginService(20);
  const pending = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123456",
  });
  assert.equal(pending.success, true);
});

import axios from "axios";

let API_URL = "https://6819db9a1ac115563506bd6e.mockapi.io/ghichu";
export function getApiUrrl() {
  return API_URL;
}
export function setApiUrrl(url: string) {
  API_URL = url;
}

export async function addExxpenese(
  title: string,
  amount: number,
  type: string
) {
  if (!API_URL) throw new Error("Chưa cấu hình API URL");
  const createdAt = new Date().toLocaleString("vi-VN");
  const response = await axios.post(API_URL, {
    title,
    amount,
    type,
    createdAt,
    is_deleted: 0,
  });
  return response.data;
}
export async function getAllExpenses() {
  if (!API_URL) return [];
  const respone = await axios.get(API_URL);
  return respone.data.filter(
    (item: any) => item.is_deleted === 0 || item.is_deleted === false
  );
}
export async function updateExxpenese(
  id: number | string,
  title: string,
  amount: number,
  type: string
) {
  if (!API_URL) throw new Error("Chưa cấu hình API URL");
  const idStr = String(id);
  const expense = await getExxpenByID(idStr);
  if (!expense) {
    throw new Error("Không tìm thấy expense");
  }
  // Giữ nguyên các field khác, chỉ update title, amount, type
  await axios.put(`${API_URL}/${idStr}`, {
    ...expense,
    title,
    amount,
    type,
  });
}
export async function getExxpenByID(id: number | string) {
  if (!API_URL) return null;
  const idStr = String(id);
  const response = await axios.get(`${API_URL}/${idStr}`);
  return response.data;
}
export async function deleteExpense(id: number | string) {
  if (!API_URL) throw new Error("Chưa cấu hình API URL");
  const idStr = String(id);
  const expense = await getExxpenByID(idStr);
  if (!expense) {
    throw new Error("Không tìm thấy expense");
  }
  // Đảm bảo gửi đầy đủ các field cần thiết
  await axios.put(`${API_URL}/${idStr}`, {
    title: expense.title,
    amount: expense.amount,
    type: expense.type,
    createdAt: expense.createdAt,
    is_deleted: 1,
  });
}

export async function getDeletedExpense() {
  if (!API_URL) return [];
  const response = await axios.get(API_URL);
  return response.data.filter(
    (item: any) => item.is_deleted === 1 || item.is_deleted === true
  );
}

export async function restoreExpense(id: number | string) {
  if (!API_URL) throw new Error("Chưa cấu hình API");
  const idstr = String(id);
  const expenes = await getExxpenByID(idstr);
  if (!expenes) {
    throw new Error("Không tìm thấy expenses");
  }
  await axios.put(`${API_URL}/${idstr}`, {
    title: expenes.title,
    amout: expenes.amount,
    type: expenes.type,
    createdAt: expenes.createdAt,
    is_deleted: 0,
  });
}
export async function synExpenses(expenes: any[]) {
  if (!API_URL) throw new Error("Chưa cấu hình API");
  try {
    let existingExpenses = [];
    try {
      const response = await axios.get(API_URL);
      existingExpenses = response.data || [];
    } catch (e) {}
    if (existingExpenses.length > 0) {
      const deletePromises = existingExpenses.map((exp: any) =>
        axios.delete(`${API_URL}/${exp.id}`).catch(() => {})
      );
      await Promise.all(deletePromises);
    }
    const promises = expenes.map((expene) =>
      axios.post(API_URL, {
        title: expene.title,
        amount: expene.amount,
        type: expene.type,
        createdAt: expene.createdAt,
        is_deleted: expene.is_deleted || 0,
      })
    );
    await Promise.all(promises);
    return { success: true };
  } catch (e: any) {
    throw new Error("Đồng bộ thất bại");
  }
}
export async function getByType(type: string) {
  if (!API_URL) throw new Error("Chưa cấu hình API");
  const allExxpenses = await getAllExpenses();
  if (type === "all") {
    return allExxpenses;
  }
  return allExxpenses.filter((item: any) => item.type === type);
}

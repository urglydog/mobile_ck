import { RefreshControl, SafeAreaView, StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { getAllExpenses, getApiUrrl, deleteExpense, setApiUrrl, synExpenses, getByType } from '@/utils/api';
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function HomeScreen() {
  const router = useRouter();

  // ========== CÂU 1: Giao diện và Cấu trúc ==========
  // (Không cần khai báo gì, chỉ dùng SafeAreaView và View trong return)

  // ========== CÂU 2: Tạo Item để hiển thị Thu-Chi ==========
  // (Dữ liệu mẫu - đã được thay thế bằng dữ liệu từ API ở câu 3)
  // const expenses = [
  //   { id: 1, title: 'Mua hàng', amount: 1000000, type: 'Chi', createdAt: '2025-11-28' },
  //   { id: 2, title: 'Bán hàng', amount: 1300000, type: 'Thu', craetedAt: '2025-11-22' },
  //   { id: 3, title: 'Mua trà sữa', amount: 100000, type: 'Chi', createdAt: '2025-10-22' },
  // ]

  // ========== CÂU 3: Thêm công việc mới vào API ==========
  const [expenses, setExpenses] = useState<any[]>([]);

  // ========== CÂU 10: Phân loại thu/chi (FILTER) ==========
  const [filter, setfilter] = useState<"all" | "Thu" | "Chi">("all");

  // ========== CÂU 3: Thêm công việc mới vào API - Load data ==========
  // ========== CÂU 10: Phân loại thu/chi - Load theo filter ==========
  const loadExpense = async () => {
    if (!getApiUrrl()) return;
    try {
      const expenses = await getByType(filter);
      setExpenses(expenses);
    } catch (error) {
      console.log("Error Loading: ", error);
    }
  }
  useEffect(() => {
    loadExpense();
  }, [filter]);

  // ========== CÂU 4: Cập nhật công việc (PUT) ==========
  // (onPress vào item được thêm ở FlatList renderItem - không cần khai báo gì ở đây)

  // ========== CÂU 5: Xóa Item (DELETE) ==========
  const [menuVisibel, setMenuVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<number | string | null>(null);
  const handleLongPress = (id: number | string) => {
    setSelectedItem(id);
    setMenuVisible(true);
  }
  const handleDeleted = async (id: number | string) => {
    setMenuVisible(false);
    Alert.alert("Xác nhận", "Xóa khoản thu chi này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa", style: "destructive",
        onPress: async () => {
          try {
            console.log("Đang xóa item với id:", id);
            await deleteExpense(id);
            console.log("Xóa thành công, đang reload...");
            await loadExpense();
            setSelectedItem(null);
            Alert.alert("Thành công", "Đã xóa thành công");
          } catch (error: any) {
            console.error("Lỗi khi xóa:", error);
            Alert.alert("Lỗi", error.message || "Không thể xóa");
          }
        }
      }
    ])
  }

  // ========== CÂU 6: Chức năng tìm kiếm ==========
  const [search, setSearch] = useState("");
  const filterExpenses = expenses.filter((e) => e.title?.toLowerCase().includes(search.toLowerCase()) || e.amount?.toString().includes(search));

  // ========== CÂU 7: Refresh danh sách ==========
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await loadExpense();
    setRefreshing(false);
  }

  // ========== CÂU 9: Tính năng đồng bộ ==========
  const [synsModalVisible, setsynsModalVisible] = useState(false);
  const [apiUrl, setApiUrrl] = useState(getApiUrrl());
  const handleSync = () => {
    setsynsModalVisible(true);
  }
  const performSyns = async () => {
    if (apiUrl.trim()) {
      setApiUrrl(apiUrl.trim());
    }
    if (!apiUrl.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập API URL"); return;
    }
    try {
      const allExpenses = await getAllExpenses();
      await synExpenses(allExpenses);
      setsynsModalVisible(false);
      Alert.alert("Thành công", "Đã đồng bộ");
      loadExpense();
    } catch (error: any) {
      Alert.alert("Lỗi", error.message || "Không thể đồng bộ");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ========== CÂU 1: Giao diện và Cấu trúc ========== */}
      <View style={styles.header}>
        <Text style={styles.title}>EXPENSE TRACKER</Text>
      </View>

      {/* ========== CÂU 5: Xóa Item - Thêm nút Thùng rác ========== */}
      <TouchableOpacity style={styles.trashbtn} onPress={() => router.push("/(tabs)/explore")}>Thùng rác</TouchableOpacity>

      {/* ========== CÂU 6: Chức năng tìm kiếm - TextInput ========== */}
      <TextInput style={styles.search} placeholder='Tìm kiếm thu chi' value={search} onChangeText={setSearch} />

      {/* ========== CÂU 9: Tính năng đồng bộ - Nút đồng bộ ========== */}
      <TouchableOpacity
        onPress={handleSync} style={styles.syncButton}
      >
        <Text>Đồng bộ</Text>
      </TouchableOpacity>

      {/* ========== CÂU 10: Phân loại thu/chi - Filter buttons ========== */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === "all" && styles.filterButtonActive,
          ]}
          onPress={() => setfilter("all")}
        >
          <Text>Tất cả</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === "Thu" && styles.filterButtonActive,
          ]}
          onPress={() => setfilter("Thu")}
        >
          <Text>Thu</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === "Chi" && styles.filterButtonActive,
          ]}
          onPress={() => setfilter("Chi")}
        >
          <Text>Chi</Text>
        </TouchableOpacity>
      </View>

      {/* ========== CÂU 2: Tạo Item để hiển thị Thu-Chi - FlatList ========== */}
      {/* ========== CÂU 4: Cập nhật công việc - onPress vào item ========== */}
      {/* ========== CÂU 5: Xóa Item - onLongPress ========== */}
      {/* ========== CÂU 6: Chức năng tìm kiếm - data={filterExpenses} ========== */}
      {/* ========== CÂU 7: Refresh danh sách - refreshControl ========== */}
      <FlatList
        data={filterExpenses}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item}
            onPress={() => {
              router.push({
                pathname: "/(tabs)/edit" as any,
                params: { id: item.id.toString() }
              })
            }
            }
            onLongPress={() => handleLongPress(item.id.toString())}
          >
            <View>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.amount}>{item.amount.toLocaleString('vi-VN')} đ</Text>
              <Text style={styles.createdAt}>{item.createdAt}</Text>
              <Text style={styles.type}>{item.type}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* ========== CÂU 5: Xóa Item - Modal xóa ========== */}
      <Modal
        visible={menuVisibel}
        transparent={true}
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.mmodalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              onPress={() => {
                if (selectedItem !== null) handleDeleted(selectedItem)
              }}
            >
              <Text style={styles.deleteText}>
                Xóa
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setMenuVisible(false)}
            >
              <Text>Hủy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ========== CÂU 9: Tính năng đồng bộ - Modal đồng bộ ========== */}
      <Modal
        visible={synsModalVisible}
        transparent={true}
        onRequestClose={() => setsynsModalVisible(false)}
      >
        <View style={styles.mmodalOverlay}>
          <View style={styles.modalContent}>
            <Text>Đồng bộ thu chi</Text>
            <TextInput
              placeholder='https://6819db9a1ac115563506bd6e.mockapi.io/ghichu'
              value={apiUrl}
              onChangeText={setApiUrrl}
              style={styles.modalInput}
            />
            <TouchableOpacity
              onPress={performSyns}
            >
              <Text>
                Đồng bộ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setsynsModalVisible(false)}
            >
              <Text>Hủy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ========== CÂU 3: Thêm công việc mới - Nút Add ========== */}
      <TouchableOpacity style={styles.addBtn}
        onPress={() => router.push("/(tabs)/add")}
      >
        <Text style={styles.addtxt}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ========== CÂU 1: Giao diện và Cấu trúc ==========
  container: {
    flex: 1, backgroundColor: '#f5f5f5f5f'
  },
  title: { fontSize: 24, fontWeight: 'bold', color: 'black' },
  header: { backgroundColor: 'blue', padding: 16, alignItems: 'center' },

  // ========== CÂU 2: Tạo Item để hiển thị Thu-Chi ==========
  item: { backgroundColor: '#fff', padding: 16, margin: 16, borderRadius: 12 },
  itemTitle: { fontSize: 17, fontWeight: '600', marginBottom: 8 },
  amount: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  type: { fontSize: 14, color: 'red' },
  createdAt: { fontSize: 12 },

  // ========== CÂU 3: Thêm công việc mới - Nút Add ==========
  addBtn: { backgroundColor: 'blue', borderRadius: 8, position: 'absolute', bottom: 20, right: 20, width: 56, height: 56 },
  addtxt: {
    fontSize: 12, fontWeight: 'bold', color: 'white',
  },

  // ========== CÂU 5: Xóa Item - Nút Thùng rác ==========
  trashbtn: { backgroundColor: 'green', borderRadius: 12, width: 56, height: 56 },

  // ========== CÂU 5: Xóa Item - Modal styles ==========
  deleteText: { color: 'red', fontSize: 16, marginBottom: 12 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12, minWidth: 200 },
  mmodalOverlay: { flex: 1, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' },

  // ========== CÂU 6: Chức năng tìm kiếm ==========
  search: {
    borderWidth: 1, borderColor: '#ccc', padding: 12, margin: 16, backgroundColor: '#fff', borderRadius: 8
  },

  // ========== CÂU 9: Tính năng đồng bộ ==========
  syncButton: { backgroundColor: 'green', padding: 12, borderRadius: 8, alignItems: 'center', margin: 16 },
  modalInput: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginVertical: 12, backgroundColor: '#fff' },

  // ========== CÂU 10: Phân loại thu/chi ==========
  filterContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0f0'
  },
  filterButtonActive: {
    backgroundColor: 'blue'
  }
});

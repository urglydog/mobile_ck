import { SafeAreaView, StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { getAllExpenses, getApiUrrl, deleteExpense, getDeletedExpense , restoreExpense} from '@/utils/api';
import { useEffect, useState } from 'react';
import axios from 'axios';


export default function Explore() {
  const [deletedExpen, setDeletedExxpnen] = useState<any[]>([]);
  const [search,setSearch] = useState("");
  const filterDeletedExxpenses = deletedExpen.filter((e)=> e.title?.toLowerCase().includes(search.toLowerCase())|| e.amount?.toString().includes(search));
    const [menuVisibel, setMenuVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<number | string | null>(null);
    const handleLongPress = (id: number | string) => {
    setSelectedItem(id);
    setMenuVisible(true);
  }
  const loadDeleted = async () => {
    if (!getApiUrrl()) {
      console.log("Chưa có API URL");
      return;
    }
    try {
      console.log("Đang load deleted expenses...");
      const data = await getDeletedExpense();
      console.log("Deleted expenses:", data);
      setDeletedExxpnen(data);
    } catch (error) {
      console.error("Lỗi:", error);
    }
  }
  useEffect(() => {
    loadDeleted();
  }, []);
  const handleRestore = async (id: number | string) => {
    setMenuVisible(false);
    Alert.alert("Xác nhận", "Khôi phục khoản thu chi này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Khôi phục",
        onPress: async () => {
          try {
            await restoreExpense(id);
            loadDeleted();
            setSelectedItem(null);
            Alert.alert("Thành công", "Đã xóa thành công");
          } catch (error: any) {
            Alert.alert("Lỗi", error.message || "Không thể khôi phục");
          }
        }
      }
    ])
  }
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Thùng rác</Text>
      </View>
    <TextInput placeholder='Tìm kiếm trong thùng rác' value={search} onChangeText={setSearch} style={styles.search}></TextInput>
      <FlatList
        data={filterDeletedExxpenses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
                    <TouchableOpacity style={styles.item}
                      
              
                      onLongPress={() => handleLongPress(item.id.toString())}
          
                    >
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.amount}>{item.amount.toLocaleString('vi-VN')} đ</Text>
            <Text style={styles.createdAt}>{item.createdAt}</Text>
            <Text style={styles.type}>{item.type}</Text>
                    </TouchableOpacity>


        )
        }
      />
      <Modal
        visible={menuVisibel}
        transparent={true}
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.mmodalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              onPress={() => {
                if (selectedItem !== null) handleRestore(selectedItem)
              }}
            >
              <Text style={styles.reStoreText}>
                Khôi phục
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
    </SafeAreaView >
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#f5f5f5f5f'
  },
  title: { fontSize: 24, fontWeight: 'bold', color: 'black' },
  header: { backgroundColor: 'blue', padding: 16, alignItems: 'center' },
  item: { backgroundColor: '#fff', padding: 16, margin: 16, borderRadius: 12 },
  itemTitle: { fontSize: 17, fontWeight: '600', marginBottom: 8 },
  amount: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  type: { fontSize: 14, color: 'red' },
  createdAt: { fontSize: 12 },
    search:{
    borderWidth: 1, borderColor: '#ccc', padding: 12, margin: 16, backgroundColor: '#fff', borderRadius: 8
  },
  reStoreText: { color: 'red', fontSize: 16, marginBottom: 12 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12, minWidth: 200 },
  mmodalOverlay: { flex: 1, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' },
});

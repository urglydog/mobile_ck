import React, { useState, useRef } from "react";
import { StyleSheet, View, Text, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useRouter } from "expo-router";
import { addExxpenese, getApiUrrl } from "@/utils/api";
export default function AddExxpenese() {
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [type, setType] = useState<"Thu" | "Chi">("Chi");
    const router = useRouter();
    const titleInputref = useRef<TextInput>(null);
    const amountInputRef = useRef<TextInput>(null);
    const handleSave = async () => {
        if (!title.trim() || !amount.trim()) {
            Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin"); return;
        }
        if (!getApiUrrl()) {
            Alert.alert("Lỗi", "Vui lòng cấu hình URL"); return;
        }
        try {
            await addExxpenese(title.trim(), parseFloat(amount), type);
            setTitle("");
            setAmount("");
            setType("Chi");
            if (titleInputref.current) titleInputref.current.clear();
            if (amountInputRef.current) amountInputRef.current.clear();
            router.back();
        } catch (error) {
            Alert.alert("Lỗi", "Không thể lưu");
        }
    }
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.form}>
                <TextInput
                    ref={titleInputref}
                    placeholder="Tên khoản thu chi"
                    value={title}
                    onChangeText={setTitle}
                    style={styles.input}
                />

                <TextInput
                    ref={amountInputRef}
                    placeholder="Số tiền"
                    value={amount}
                    onChangeText={setAmount}
                    style={styles.input}
                    keyboardType="numeric"
                />
                <View style={styles.typeContainer}>
                    <Text style={styles.label}>Loại:</Text>
                    <View style={styles.typeButtons}>
                        <TouchableOpacity
                            style={[styles.typeButton, type === "Thu" && styles.typeButtonActive]}
                            onPress={() => setType("Thu")}
                        >
                            <Text style={[styles.typeButtonText, type === "Thu" && styles.typeButtonTextActive]}>
                                Thu
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.typeButton, type === "Chi" && styles.typeButtonActive]}
                            onPress={() => setType("Chi")}
                        >
                            <Text style={[styles.typeButtonText, type === "Chi" && styles.typeButtonTextActive]}>
                                Chi
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <TouchableOpacity style={styles.button} onPress={handleSave}>
                    <Text style={styles.buttonText}>Add</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )

}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5f5" },
    form: { padding: 16 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16, backgroundColor: '#fff' },
    typeContainer: { marginBottom: 16 },
    label: { marginBottom: 8 },
    typeButtons: { flexDirection: 'row', gap: 12 },
    typeButton: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: '#f0f0f0', alignItems: 'center' },
    typeButtonActive: { backgroundColor: 'blue' },
    typeButtonText: { color: '#666' },
    typeButtonTextActive: { color: '#fff' },
    button: { backgroundColor: 'blue', padding: 16, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: 'white', fontSize: 12, fontWeight: 'bold' }
})


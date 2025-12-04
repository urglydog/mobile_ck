import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, Text, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from "expo-router";
import { addExxpenese, getApiUrrl, updateExxpenese, getAllExpenses, getExxpenByID } from "@/utils/api";
export default function EditExxpenese() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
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
            await updateExxpenese(id || "0", title.trim(), parseFloat(amount), "Chi");
            setTitle("");
            setAmount("");
            if (titleInputref.current) titleInputref.current.clear();
            if (amountInputRef.current) amountInputRef.current.clear();
            router.back();
        } catch (error) {
            Alert.alert("Lỗi", "Không thể cập nhật");
        }
    }
    const loadExpense = async () => {
        if (!getApiUrrl()) {
            Alert.alert("Lỗi", "Vui lòng cấu hình URL"); return;

        }
        try {
            const found = await getExxpenByID(id || "0");
            if (found) {
                setTitle(found.title || "");
                setAmount(found.amount?.toString() || "");

            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể tải dữ liệu");
        }
    }
    useEffect(() => {
        loadExpense();
    }, [])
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
                />
                <TouchableOpacity style={styles.button} onPress={handleSave}>
                    <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )

}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5f5f5" },
    form: { padding: 16 },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
        backgroundColor: '$fff'
    },
    button: {
        backgroundColor: 'blue',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center'
    },
    buttonText: {
        color: 'white', fontSize: 12, fontWeight: 'bold'
    }
})


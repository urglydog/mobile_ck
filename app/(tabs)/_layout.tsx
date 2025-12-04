import { Stack } from 'expo-router';



export default function TabLayout() {

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="add"
        options={{ title: "Thêm thu chi" }} />
      <Stack.Screen name="edit"
        options={{ title: "Sửa thu chi" }} />
      <Stack.Screen name="explore"
        options={{ title: "Thùng rác" }} />
    </Stack>

  );
}

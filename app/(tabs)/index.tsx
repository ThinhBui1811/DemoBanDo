import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

export default function App() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getCurrentLocation() {
      try {
        // 1. Xin quyền truy cập vị trí trên máy thật
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Bạn đã từ chối quyền truy cập vị trí.');
          setLoading(false);
          return;
        }

        // 2. Lấy tọa độ từ chip GPS của điện thoại
        let currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
      } catch (error) {
        setErrorMsg('Không thể lấy được vị trí. Vui lòng bật GPS (Vị trí) trên điện thoại và thử lại.');
      } finally {
        setLoading(false);
      }
    }

    getCurrentLocation();
  }, []); 

  // Trạng thái 1: Đang tải
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ marginTop: 10 }}>Đang kết nối GPS trên máy thật...</Text>
      </View>
    );
  }

  // Trạng thái 2: Lỗi hoặc từ chối quyền
  if (errorMsg) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{errorMsg}</Text>
      </View>
    );
  }

  // Trạng thái 3: Hiển thị bản đồ thành công
  return (
    <View style={styles.screen}>
      {location && (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          {/* Cắm cờ tại vị trí của mình */}
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="Vị trí của bạn"
            description="Phát hiện từ điện thoại thật"
          />
        </MapView>
      )}
      
      {/* Khung hiển thị thông tin tọa độ */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Tọa độ GPS:</Text>
        <Text>Vĩ độ: {location?.coords.latitude.toFixed(5)}</Text>
        <Text>Kinh độ: {location?.coords.longitude.toFixed(5)}</Text>
      </View>
    </View>
  );
}

// Phần CSS trang trí
const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  map: { width: '100%', height: '100%' },
  errorText: { color: 'red', fontSize: 16, textAlign: 'center' },
  infoBox: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 5, 
    shadowColor: '#000', 
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  infoTitle: { fontWeight: 'bold', marginBottom: 5, color: '#3b82f6' }
});
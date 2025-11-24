import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { BarChart, PieChart } from 'react-native-gifted-charts';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface DashboardStats {
  total_vehicles: number;
  total_equipments: number;
  equipment_in_stock: number;
  equipment_in_use: number;
  equipment_in_maintenance: number;
  open_maintenance: number;
  equipment_status: Array<{ _id: string; count: number }>;
  equipment_by_marca: Array<{ _id: string; count: number }>;
}

export default function DashboardScreen() {
  const { user, token, logout } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const pieData = stats?.equipment_status.map((item, index) => {
    const colors = ['#4CAF50', '#2196F3', '#FF9800'];
    const labels: Record<string, string> = {
      estoque: 'Estoque',
      uso: 'Em Uso',
      manutencao: 'Manutenção',
    };
    return {
      value: item.count,
      color: colors[index % colors.length],
      label: labels[item._id] || item._id,
    };
  }) || [];

  const barData = stats?.equipment_by_marca.slice(0, 5).map((item) => ({
    value: item.count,
    label: item._id || 'N/A',
  })) || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSubtitle}>Olá, {user?.name}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: '#4CAF50' }]}>
            <Ionicons name="car-sport" size={32} color="#fff" />
            <Text style={styles.statValue}>{stats?.total_vehicles || 0}</Text>
            <Text style={styles.statLabel}>Veículos</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#2196F3' }]}>
            <Ionicons name="hardware-chip" size={32} color="#fff" />
            <Text style={styles.statValue}>{stats?.total_equipments || 0}</Text>
            <Text style={styles.statLabel}>Equipamentos</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: '#FF9800' }]}>
            <Ionicons name="cube" size={32} color="#fff" />
            <Text style={styles.statValue}>{stats?.equipment_in_stock || 0}</Text>
            <Text style={styles.statLabel}>Em Estoque</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#9C27B0' }]}>
            <Ionicons name="construct" size={32} color="#fff" />
            <Text style={styles.statValue}>{stats?.equipment_in_maintenance || 0}</Text>
            <Text style={styles.statLabel}>Manutenção</Text>
          </View>
        </View>

        {/* Charts */}
        {pieData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Status dos Equipamentos</Text>
            <View style={styles.chartContainer}>
              <PieChart
                data={pieData}
                radius={100}
                showText
                textColor="#000"
                textSize={14}
                focusOnPress
              />
            </View>
            <View style={styles.legend}>
              {pieData.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                  <Text style={styles.legendText}>
                    {item.label}: {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {barData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Equipamentos por Marca</Text>
            <View style={styles.chartContainer}>
              <BarChart
                data={barData}
                width={300}
                height={200}
                barWidth={40}
                barBorderRadius={4}
                frontColor="#007AFF"
                yAxisThickness={0}
                xAxisThickness={0}
                hideRules
              />
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/vehicles')}
          >
            <Ionicons name="car" size={24} color="#007AFF" />
            <Text style={styles.actionText}>Gerenciar Veículos</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/equipments')}
          >
            <Ionicons name="hardware-chip" size={24} color="#007AFF" />
            <Text style={styles.actionText}>Gerenciar Equipamentos</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/maintenance')}
          >
            <Ionicons name="construct" size={24} color="#007AFF" />
            <Text style={styles.actionText}>Manutenções</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    padding: 24,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  logoutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  legend: {
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#666',
  },
  actionsContainer: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
});

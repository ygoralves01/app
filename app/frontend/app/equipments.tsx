import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Equipment {
  _id: string;
  tipo: string;
  modelo: string;
  numero_serie: string;
  numero_final: string;
  marca?: string;
  tecnologia?: string;
  status: string;
  vehicle_id?: string;
}

export default function EquipmentsScreen() {
  const { token, user } = useAuthStore();
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const fetchEquipments = async () => {
    try {
      const params = filterStatus ? `?status=${filterStatus}` : '';
      const response = await axios.get(`${BACKEND_URL}/api/equipments${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEquipments(response.data);
    } catch (error) {
      console.error('Error fetching equipments:', error);
      Alert.alert('Erro', 'Falha ao carregar equipamentos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEquipments();
  }, [filterStatus]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEquipments();
  };

  const filteredEquipments = equipments.filter(
    (e) =>
      e.numero_serie?.toLowerCase().includes(searchText.toLowerCase()) ||
      e.numero_final?.toLowerCase().includes(searchText.toLowerCase()) ||
      e.tipo?.toLowerCase().includes(searchText.toLowerCase()) ||
      e.modelo?.toLowerCase().includes(searchText.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'estoque':
        return '#4CAF50';
      case 'uso':
        return '#2196F3';
      case 'manutencao':
        return '#FF9800';
      default:
        return '#666';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'estoque':
        return 'Estoque';
      case 'uso':
        return 'Em Uso';
      case 'manutencao':
        return 'Manutenção';
      default:
        return status;
    }
  };

  const renderEquipment = ({ item }: { item: Equipment }) => (
    <TouchableOpacity
      style={styles.equipmentCard}
      onPress={() => router.push(`/equipment-detail?id=${item._id}`)}
    >
      <View style={styles.equipmentHeader}>
        <Ionicons name="hardware-chip" size={24} color="#007AFF" />
        <View style={styles.equipmentInfo}>
          <Text style={styles.equipmentTipo}>{item.tipo}</Text>
          <Text style={styles.equipmentModelo}>{item.modelo}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
        </View>
      </View>
      <View style={styles.equipmentDetails}>
        <Text style={styles.equipmentDetail}>Nº Série: {item.numero_serie}</Text>
        <Text style={styles.equipmentDetail}>Nº Final: {item.numero_final}</Text>
        {item.marca && (
          <Text style={styles.equipmentDetail}>Marca: {item.marca}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Equipamentos</Text>
        {user?.role !== 'viewer' && (
          <TouchableOpacity
            onPress={() => router.push('/equipment-form')}
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filtersContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por número ou tipo"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <View style={styles.statusFilters}>
          <TouchableOpacity
            style={[styles.filterButton, !filterStatus && styles.filterButtonActive]}
            onPress={() => setFilterStatus(null)}
          >
            <Text style={[styles.filterText, !filterStatus && styles.filterTextActive]}>
              Todos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterStatus === 'estoque' && styles.filterButtonActive]}
            onPress={() => setFilterStatus('estoque')}
          >
            <Text style={[styles.filterText, filterStatus === 'estoque' && styles.filterTextActive]}>
              Estoque
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterStatus === 'uso' && styles.filterButtonActive]}
            onPress={() => setFilterStatus('uso')}
          >
            <Text style={[styles.filterText, filterStatus === 'uso' && styles.filterTextActive]}>
              Em Uso
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterStatus === 'manutencao' && styles.filterButtonActive]}
            onPress={() => setFilterStatus('manutencao')}
          >
            <Text style={[styles.filterText, filterStatus === 'manutencao' && styles.filterTextActive]}>
              Manutenção
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredEquipments}
        renderItem={renderEquipment}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="hardware-chip-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum equipamento encontrado</Text>
            {user?.role !== 'viewer' && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => router.push('/equipment-form')}
              >
                <Text style={styles.emptyButtonText}>Cadastrar Equipamento</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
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
    padding: 16,
    paddingTop: 60,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    padding: 8,
  },
  filtersContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
  },
  statusFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  equipmentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  equipmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  equipmentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  equipmentTipo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  equipmentModelo: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  equipmentDetails: {
    paddingLeft: 36,
  },
  equipmentDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  emptyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
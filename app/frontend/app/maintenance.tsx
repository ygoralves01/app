import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface MaintenanceRecord {
  _id: string;
  equipment_id: string;
  descricao: string;
  data_inicio: string;
  data_previsao?: string;
  data_fim?: string;
  status: string;
  responsavel?: string;
  equipment?: {
    _id: string;
    tipo: string;
    modelo: string;
    numero_serie: string;
  };
}

export default function MaintenanceScreen() {
  const { token, user } = useAuthStore();
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const fetchRecords = async () => {
    try {
      const params = filterStatus ? `?status=${filterStatus}` : '';
      const response = await axios.get(`${BACKEND_URL}/api/maintenance${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecords(response.data);
    } catch (error) {
      console.error('Error fetching maintenance records:', error);
      Alert.alert('Erro', 'Falha ao carregar manutenções');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [filterStatus]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRecords();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aberta':
        return '#FF9800';
      case 'em_andamento':
        return '#2196F3';
      case 'concluida':
        return '#4CAF50';
      default:
        return '#666';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'aberta':
        return 'Aberta';
      case 'em_andamento':
        return 'Em Andamento';
      case 'concluida':
        return 'Concluída';
      default:
        return status;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR });
    } catch {
      return '-';
    }
  };

  const renderRecord = ({ item }: { item: MaintenanceRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordHeader}>
        <Ionicons name="construct" size={24} color="#007AFF" />
        <View style={styles.recordInfo}>
          <Text style={styles.recordTitle}>
            {item.equipment?.tipo || 'Equipamento'}
          </Text>
          <Text style={styles.recordSubtitle}>
            {item.equipment?.modelo} - {item.equipment?.numero_serie}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
        </View>
      </View>

      <View style={styles.recordDetails}>
        <Text style={styles.recordDescription}>{item.descricao}</Text>
        
        <View style={styles.dateContainer}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.dateLabel}>Início:</Text>
            <Text style={styles.dateValue}>{formatDate(item.data_inicio)}</Text>
          </View>
          
          {item.data_previsao && (
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.dateLabel}>Previsão:</Text>
              <Text style={styles.dateValue}>{formatDate(item.data_previsao)}</Text>
            </View>
          )}
          
          {item.data_fim && (
            <View style={styles.dateRow}>
              <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" />
              <Text style={styles.dateLabel}>Conclusão:</Text>
              <Text style={styles.dateValue}>{formatDate(item.data_fim)}</Text>
            </View>
          )}
        </View>

        {item.responsavel && (
          <View style={styles.responsavelContainer}>
            <Ionicons name="person-outline" size={16} color="#666" />
            <Text style={styles.responsavelText}>Responsável: {item.responsavel}</Text>
          </View>
        )}
      </View>
    </View>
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
        <Text style={styles.headerTitle}>Manutenções</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.filtersContainer}>
        <TouchableOpacity
          style={[styles.filterButton, !filterStatus && styles.filterButtonActive]}
          onPress={() => setFilterStatus(null)}
        >
          <Text style={[styles.filterText, !filterStatus && styles.filterTextActive]}>
            Todas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'aberta' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('aberta')}
        >
          <Text style={[styles.filterText, filterStatus === 'aberta' && styles.filterTextActive]}>
            Abertas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'em_andamento' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('em_andamento')}
        >
          <Text style={[styles.filterText, filterStatus === 'em_andamento' && styles.filterTextActive]}>
            Em Andamento
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'concluida' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('concluida')}
        >
          <Text style={[styles.filterText, filterStatus === 'concluida' && styles.filterTextActive]}>
            Concluídas
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={records}
        renderItem={renderRecord}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="construct-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhuma manutenção encontrada</Text>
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
  filtersContainer: {
    flexDirection: 'row',
    padding: 16,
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
    paddingTop: 0,
  },
  recordCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  recordInfo: {
    flex: 1,
    marginLeft: 12,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  recordSubtitle: {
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
  recordDetails: {
    paddingLeft: 36,
  },
  recordDescription: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
  },
  dateContainer: {
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dateLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 4,
  },
  dateValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  responsavelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  responsavelText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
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
});

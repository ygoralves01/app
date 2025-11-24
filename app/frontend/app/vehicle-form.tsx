import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function VehicleFormScreen() {
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    placa: '',
    modelo: '',
    carroceria: '',
    tecnologia: '',
    fabricante: '',
    ano_fabricacao: '',
    ano_modelo: '',
    responsavel: '',
    observacoes: '',
  });

  const handleSubmit = async () => {
    if (!formData.placa || !formData.modelo) {
      Alert.alert('Erro', 'Placa e Modelo são obrigatórios');
      return;
    }

    setLoading(true);
    try {
      const data: any = {
        placa: formData.placa,
        modelo: formData.modelo,
      };

      if (formData.carroceria) data.carroceria = formData.carroceria;
      if (formData.tecnologia) data.tecnologia = formData.tecnologia;
      if (formData.fabricante) data.fabricante = formData.fabricante;
      if (formData.ano_fabricacao) data.ano_fabricacao = parseInt(formData.ano_fabricacao);
      if (formData.ano_modelo) data.ano_modelo = parseInt(formData.ano_modelo);
      if (formData.responsavel) data.responsavel = formData.responsavel;
      if (formData.observacoes) data.observacoes = formData.observacoes;

      await axios.post(`${BACKEND_URL}/api/vehicles`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Alert.alert('Sucesso', 'Veículo cadastrado com sucesso', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.error('Error creating vehicle:', error);
      Alert.alert('Erro', error.response?.data?.detail || 'Falha ao cadastrar veículo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Novo Veículo</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content}>
          <View style={styles.form}>
            <Text style={styles.label}>Placa *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: ABC-1234"
              value={formData.placa}
              onChangeText={(text) => setFormData({ ...formData, placa: text.toUpperCase() })}
              autoCapitalize="characters"
            />

            <Text style={styles.label}>Modelo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Apache VW"
              value={formData.modelo}
              onChangeText={(text) => setFormData({ ...formData, modelo: text })}
            />

            <Text style={styles.label}>Carroceria</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: MIDI 11, BÁSICO"
              value={formData.carroceria}
              onChangeText={(text) => setFormData({ ...formData, carroceria: text })}
            />

            <Text style={styles.label}>Tecnologia</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Elétrico, Diesel"
              value={formData.tecnologia}
              onChangeText={(text) => setFormData({ ...formData, tecnologia: text })}
            />

            <Text style={styles.label}>Fabricante</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Volkswagen, Mercedes-Benz"
              value={formData.fabricante}
              onChangeText={(text) => setFormData({ ...formData, fabricante: text })}
            />

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Ano Fabricação</Text>
                <TextInput
                  style={styles.input}
                  placeholder="2024"
                  value={formData.ano_fabricacao}
                  onChangeText={(text) => setFormData({ ...formData, ano_fabricacao: text })}
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>

              <View style={styles.halfInput}>
                <Text style={styles.label}>Ano Modelo</Text>
                <TextInput
                  style={styles.input}
                  placeholder="2025"
                  value={formData.ano_modelo}
                  onChangeText={(text) => setFormData({ ...formData, ano_modelo: text })}
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>
            </View>

            <Text style={styles.label}>Responsável</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do responsável"
              value={formData.responsavel}
              onChangeText={(text) => setFormData({ ...formData, responsavel: text })}
            />

            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observações adicionais"
              value={formData.observacoes}
              onChangeText={(text) => setFormData({ ...formData, observacoes: text })}
              multiline
              numberOfLines={4}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Cadastrar Veículo</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  content: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 16,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 1,
    marginRight: 8,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 32,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

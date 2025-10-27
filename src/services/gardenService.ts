import { supabase } from '../lib/supabase';
import { SensorReading, PumpStatus, PumpHistory, PumpSchedule } from '../types/garden';

export const gardenService = {
  async getLatestSensorReading(): Promise<SensorReading | null> {
    const { data, error } = await supabase
      .from('sensor_readings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getPumpStatus(): Promise<PumpStatus | null> {
    const { data, error } = await supabase
      .from('pump_status')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async updatePumpStatus(isOn: boolean, mode: 'automatic' | 'manual'): Promise<void> {
    const currentStatus = await this.getPumpStatus();

    if (!currentStatus) {
      const { error: insertError } = await supabase
        .from('pump_status')
        .insert({ is_on: isOn, mode, updated_at: new Date().toISOString() });

      if (insertError) throw insertError;
    } else {
      const { error: updateError } = await supabase
        .from('pump_status')
        .update({ is_on: isOn, mode, updated_at: new Date().toISOString() })
        .eq('id', currentStatus.id);

      if (updateError) throw updateError;
    }

    const latestReading = await this.getLatestSensorReading();
    await this.addPumpHistory(
      isOn ? 'ON' : 'OFF',
      mode === 'manual' ? 'manual' : 'automatic',
      latestReading?.soil_moisture || null
    );
  },

  async togglePumpManually(isOn: boolean): Promise<void> {
    const currentStatus = await this.getPumpStatus();
    await this.updatePumpStatus(isOn, currentStatus?.mode || 'manual');
  },

  async switchMode(mode: 'automatic' | 'manual'): Promise<void> {
    const currentStatus = await this.getPumpStatus();
    await this.updatePumpStatus(currentStatus?.is_on || false, mode);
  },

  async addPumpHistory(
    action: 'ON' | 'OFF',
    trigger: 'manual' | 'automatic' | 'scheduled',
    soilMoisture: number | null
  ): Promise<void> {
    const { error } = await supabase
      .from('pump_history')
      .insert({
        action,
        trigger,
        soil_moisture: soilMoisture,
        created_at: new Date().toISOString()
      });

    if (error) throw error;
  },

  async getPumpHistory(limit: number = 20): Promise<PumpHistory[]> {
    const { data, error } = await supabase
      .from('pump_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  async getSchedules(): Promise<PumpSchedule[]> {
    const { data, error } = await supabase
      .from('pump_schedules')
      .select('*')
      .order('day_of_week', { ascending: true })
      .order('time', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async addSchedule(
    dayOfWeek: number,
    time: string,
    durationMinutes: number
  ): Promise<void> {
    const { error } = await supabase
      .from('pump_schedules')
      .insert({
        day_of_week: dayOfWeek,
        time,
        duration_minutes: durationMinutes,
        is_active: true
      });

    if (error) throw error;
  },

  async deleteSchedule(id: string): Promise<void> {
    const { error } = await supabase
      .from('pump_schedules')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async toggleSchedule(id: string, isActive: boolean): Promise<void> {
    const { error } = await supabase
      .from('pump_schedules')
      .update({ is_active: isActive })
      .eq('id', id);

    if (error) throw error;
  },

  subscribeSensorReadings(callback: (reading: SensorReading) => void) {
    return supabase
      .channel('sensor_readings_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sensor_readings' },
        (payload) => callback(payload.new as SensorReading)
      )
      .subscribe();
  },

  subscribePumpStatus(callback: (status: PumpStatus) => void) {
    return supabase
      .channel('pump_status_changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'pump_status' },
        (payload) => callback(payload.new as PumpStatus)
      )
      .subscribe();
  },

  subscribePumpHistory(callback: (history: PumpHistory) => void) {
    return supabase
      .channel('pump_history_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'pump_history' },
        (payload) => callback(payload.new as PumpHistory)
      )
      .subscribe();
  }
};

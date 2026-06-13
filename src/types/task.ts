export type TaskStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export type TaskType = 'departure' | 'arrival' | 'shifting' | 'other';

export type UserRole = 'dispatcher' | 'captain';

export interface Ship {
  id: string;
  name: string;
  imo?: string;
  length?: number;
  tonnage?: number;
  flag?: string;
}

export interface Berth {
  id: string;
  name: string;
  area: string;
  longitude: number;
  latitude: number;
}

export interface Tug {
  id: string;
  name: string;
  horsepower: number;
  status: 'idle' | 'working' | 'maintenance';
  captain: string;
  longitude?: number;
  latitude?: number;
}

export interface TaskNode {
  id: string;
  type: 'departure' | 'arrival' | 'completed' | 'custom';
  title: string;
  time?: string;
  remark?: string;
  completed: boolean;
}

export interface TaskMedia {
  id: string;
  type: 'image' | 'voice';
  url: string;
  duration?: number;
  uploadTime: string;
  uploader: string;
}

export interface Task {
  id: string;
  taskNo: string;
  type: TaskType;
  status: TaskStatus;
  ship: Ship;
  berthFrom?: Berth;
  berthTo?: Berth;
  tugCount: number;
  tugs: Tug[];
  planTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  fuelConsumption?: number;
  description?: string;
  dispatcher: string;
  acceptedAt?: string;
  completedAt?: string;
  nodes: TaskNode[];
  media: TaskMedia[];
  anomaly?: string;
  createdAt: string;
  longitude?: number;
  latitude?: number;
}

export interface HandoverItem {
  id: string;
  taskId?: string;
  title: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'done';
  createdAt: string;
  creator: string;
}

export interface HandoverRecord {
  id: string;
  shiftName: string;
  fromUser: string;
  toUser: string;
  handoverTime: string;
  items: HandoverItem[];
  remark?: string;
}

export interface Message {
  id: string;
  type: 'system' | 'task' | 'alert' | 'notice';
  title: string;
  content: string;
  taskId?: string;
  read: boolean;
  createdAt: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  todayTotal: number;
  avgDuration?: number;
  totalFuelConsumption?: number;
}

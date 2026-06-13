import { create } from 'zustand';
import type { Task, TaskStatus, TaskStats, HandoverItem, HandoverRecord, Message } from '@/types/task';
import { mockTasks, mockStats, mockHandoverItems, mockHandoverRecords, mockMessages, mockTugs, mockBerths, mockShips } from '@/data/mockTasks';

interface TaskState {
  tasks: Task[];
  stats: TaskStats;
  handoverItems: HandoverItem[];
  handoverRecords: HandoverRecord[];
  messages: Message[];
  currentRole: 'dispatcher' | 'captain';
  filterStatus: TaskStatus | 'all';
  selectedTask: Task | null;

  setFilterStatus: (status: TaskStatus | 'all') => void;
  setSelectedTask: (task: Task | null) => void;
  setCurrentRole: (role: 'dispatcher' | 'captain') => void;
  acceptTask: (taskId: string, tugId: string) => void;
  updateTaskNode: (taskId: string, nodeId: string, time: string, remark?: string) => void;
  completeTask: (taskId: string, fuelConsumption: number, anomaly?: string) => void;
  addTask: (task: Partial<Task>) => void;
  markMessageRead: (msgId: string) => void;
  markAllMessagesRead: () => void;
  addHandoverItem: (item: Omit<HandoverItem, 'id' | 'createdAt'>) => void;
  toggleHandoverItem: (itemId: string) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: mockTasks,
  stats: mockStats,
  handoverItems: mockHandoverItems,
  handoverRecords: mockHandoverRecords,
  messages: mockMessages,
  currentRole: 'captain',
  filterStatus: 'all',
  selectedTask: null,

  setFilterStatus: (status) => set({ filterStatus: status }),

  setSelectedTask: (task) => set({ selectedTask: task }),

  setCurrentRole: (role) => set({ currentRole: role }),

  acceptTask: (taskId, tugId) => {
    const tug = mockTugs.find(t => t.id === tugId);
    set((state) => ({
      tasks: state.tasks.map(t =>
        t.id === taskId
          ? { ...t, status: 'accepted' as TaskStatus, acceptedAt: new Date().toISOString(), tugs: tug ? [...t.tugs, tug] : t.tugs }
          : t
      ),
      stats: {
        ...state.stats,
        pending: state.stats.pending - 1,
        inProgress: state.stats.inProgress + 1,
      },
    }));
    console.log('[TaskStore] acceptTask', { taskId, tugId });
  },

  updateTaskNode: (taskId, nodeId, time, remark) => {
    set((state) => ({
      tasks: state.tasks.map(t => {
        if (t.id !== taskId) return t;
        const updatedNodes = t.nodes.map(n =>
          n.id === nodeId ? { ...n, completed: true, time, remark: remark || n.remark } : n
        );
        const hasStarted = updatedNodes.some(n => n.completed);
        return {
          ...t,
          status: hasStarted ? 'in_progress' as TaskStatus : t.status,
          actualStartTime: hasStarted && !t.actualStartTime ? time : t.actualStartTime,
          nodes: updatedNodes,
        };
      }),
    }));
    console.log('[TaskStore] updateTaskNode', { taskId, nodeId, time });
  },

  completeTask: (taskId, fuelConsumption, anomaly) => {
    const now = new Date().toISOString();
    set((state) => ({
      tasks: state.tasks.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: 'completed' as TaskStatus,
              completedAt: now,
              actualEndTime: now,
              fuelConsumption,
              anomaly: anomaly || t.anomaly,
              nodes: t.nodes.map(n => ({ ...n, completed: true, time: n.time || now })),
            }
          : t
      ),
      stats: {
        ...state.stats,
        inProgress: state.stats.inProgress - 1,
        completed: state.stats.completed + 1,
        totalFuelConsumption: (state.stats.totalFuelConsumption || 0) + fuelConsumption,
      },
    }));
    console.log('[TaskStore] completeTask', { taskId, fuelConsumption });
  },

  addTask: (task) => {
    const newTask: Task = {
      id: `task_${Date.now()}`,
      taskNo: `TK-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${String(get().tasks.length + 1).padStart(3, '0')}`,
      type: task.type || 'arrival',
      status: 'pending',
      ship: task.ship || mockShips[0],
      berthFrom: task.berthFrom,
      berthTo: task.berthTo,
      tugCount: task.tugCount || 2,
      tugs: [],
      planTime: task.planTime || new Date().toISOString(),
      description: task.description || '',
      dispatcher: '调度员-当前用户',
      nodes: task.nodes || [
        { id: 'n1', type: 'departure', title: '拖轮出发', completed: false },
        { id: 'n2', type: 'arrival', title: '到达指定位置', completed: false },
        { id: 'n3', type: 'completed', title: '作业完成', completed: false },
      ],
      media: [],
      createdAt: new Date().toISOString(),
      longitude: task.berthTo?.longitude || 121.512,
      latitude: task.berthTo?.latitude || 31.231,
    };
    set((state) => ({
      tasks: [newTask, ...state.tasks],
      stats: {
        ...state.stats,
        total: state.stats.total + 1,
        pending: state.stats.pending + 1,
        todayTotal: state.stats.todayTotal + 1,
      },
    }));
    console.log('[TaskStore] addTask', { taskNo: newTask.taskNo });
  },

  markMessageRead: (msgId) => {
    set((state) => ({
      messages: state.messages.map(m =>
        m.id === msgId ? { ...m, read: true } : m
      ),
    }));
  },

  markAllMessagesRead: () => {
    set((state) => ({
      messages: state.messages.map(m => ({ ...m, read: true })),
    }));
  },

  addHandoverItem: (item) => {
    const newItem: HandoverItem = {
      ...item,
      id: `hi_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      handoverItems: [newItem, ...state.handoverItems],
    }));
    console.log('[TaskStore] addHandoverItem');
  },

  toggleHandoverItem: (itemId) => {
    set((state) => ({
      handoverItems: state.handoverItems.map(item =>
        item.id === itemId ? { ...item, status: item.status === 'pending' ? 'done' : 'pending' } : item
      ),
    }));
  },
}));

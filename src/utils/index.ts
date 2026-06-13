import type { TaskStatus, TaskType } from '@/types/task';

export const getStatusText = (status: TaskStatus): string => {
  const map: Record<TaskStatus, string> = {
    pending: '待接单',
    accepted: '已接单',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return map[status];
};

export const getTaskTypeText = (type: TaskType): string => {
  const map: Record<TaskType, string> = {
    departure: '离泊',
    arrival: '靠泊',
    shifting: '移泊',
    other: '其他',
  };
  return map[type];
};

export const formatTime = (timeStr?: string): string => {
  if (!timeStr) return '--';
  const date = new Date(timeStr);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hours}:${minutes}`;
};

export const formatTimeShort = (timeStr?: string): string => {
  if (!timeStr) return '--';
  const date = new Date(timeStr);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const getDurationText = (start?: string, end?: string): string => {
  if (!start || !end) return '--';
  const diff = new Date(end).getTime() - new Date(start).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}小时${mins > 0 ? mins + '分钟' : ''}`;
};

export const getPriorityText = (priority: 'high' | 'medium' | 'low'): string => {
  const map = { high: '高', medium: '中', low: '低' };
  return map[priority];
};

export const getMessageTypeText = (type: string): string => {
  const map: Record<string, string> = {
    system: '系统通知',
    task: '任务通知',
    alert: '预警提醒',
    notice: '公告通知',
  };
  return map[type] || '通知';
};

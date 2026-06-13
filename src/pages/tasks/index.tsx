import React, { useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import TaskCard from '@/components/TaskCard';
import { useTaskStore } from '@/store/useTaskStore';
import type { TaskStatus } from '@/types/task';
import { mockTugs } from '@/data/mockTasks';

const filterOptions: { label: string; value: TaskStatus | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '待接单', value: 'pending' },
  { label: '进行中', value: 'in_progress' },
  { label: '已完成', value: 'completed' },
];

const TasksPage: React.FC = () => {
  const { tasks, stats, filterStatus, currentRole, setFilterStatus, setCurrentRole, acceptTask } = useTaskStore();

  const filteredTasks = useMemo(() => {
    if (filterStatus === 'all') return tasks;
    if (filterStatus === 'in_progress') {
      return tasks.filter(t => t.status === 'in_progress' || t.status === 'accepted');
    }
    return tasks.filter(t => t.status === filterStatus);
  }, [tasks, filterStatus]);

  const handleRoleSwitch = () => {
    const newRole = currentRole === 'captain' ? 'dispatcher' : 'captain';
    setCurrentRole(newRole);
    Taro.showToast({
      title: `已切换为${newRole === 'captain' ? '船长' : '调度员'}`,
      icon: 'none',
    });
  };

  const handleTaskClick = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`,
    });
  };

  const handleAccept = (taskId: string) => {
    const availableTug = mockTugs.find(t => t.status === 'idle');
    if (availableTug) {
      acceptTask(taskId, availableTug.id);
      Taro.showToast({
        title: '接单成功',
        icon: 'success',
      });
    } else {
      Taro.showToast({
        title: '暂无空闲拖轮',
        icon: 'none',
      });
    }
  };

  const handleCreate = () => {
    Taro.navigateTo({
      url: '/pages/create-task/index',
    });
  };

  const pendingCount = stats.pending;

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <Text className={styles.greeting}>
            {currentRole === 'captain' ? '船长您好' : '调度员您好'}
          </Text>
          <View className={styles.roleSwitch} onClick={handleRoleSwitch}>
            <Text className={styles.roleIcon}>{currentRole === 'captain' ? '🚢' : '📋'}</Text>
            <Text className={styles.roleText}>{currentRole === 'captain' ? '船长' : '调度员'}</Text>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>{stats.todayTotal}</Text>
            <Text className={styles.statsLabel}>今日任务</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>{pendingCount}</Text>
            <Text className={styles.statsLabel}>待接单</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>{stats.inProgress}</Text>
            <Text className={styles.statsLabel}>进行中</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>{stats.completed}</Text>
            <Text className={styles.statsLabel}>已完成</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterSection}>
        <ScrollView scrollX className={styles.filterScroll} enhanced showScrollbar={false}>
          {filterOptions.map(opt => (
            <View
              key={opt.value}
              className={classnames(styles.filterItem, filterStatus === opt.value && styles.active)}
              onClick={() => setFilterStatus(opt.value)}
            >
              <Text className={styles.filterText}>{opt.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <ScrollView scrollY className={styles.taskList} enhanced showScrollbar={false}>
        {filteredTasks.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyText}>暂无任务</Text>
          </View>
        ) : (
          filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => handleTaskClick(task.id)}
              showAction={currentRole === 'captain' && task.status === 'pending'}
              actionText="一键接单"
              onAction={() => handleAccept(task.id)}
            />
          ))
        )}
      </ScrollView>

      {currentRole === 'dispatcher' && (
        <View className={styles.fab} onClick={handleCreate}>
          <Text className={styles.fabIcon}>+</Text>
        </View>
      )}
    </View>
  );
};

export default TasksPage;

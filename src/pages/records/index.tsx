import React, { useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import TaskCard from '@/components/TaskCard';
import { useTaskStore } from '@/store/useTaskStore';
import { getDurationText } from '@/utils';

const RecordsPage: React.FC = () => {
  const { tasks, stats } = useTaskStore();

  const completedTasks = useMemo(() => {
    return tasks.filter(t => t.status === 'completed' || t.status === 'cancelled');
  }, [tasks]);

  const groupedTasks = useMemo(() => {
    const groups: Record<string, typeof completedTasks> = {};
    completedTasks.forEach(task => {
      const date = task.completedAt || task.createdAt;
      const dateStr = new Date(date).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(task);
    });
    return Object.entries(groups).sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
  }, [completedTasks]);

  const completionRate = stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : '0';

  const handleTaskClick = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`,
    });
  };

  const handleFilter = () => {
    Taro.showActionSheet({
      itemList: ['今日', '本周', '本月', '自定义'],
      success: (res) => {
        const labels = ['今日', '本周', '本月', '自定义'];
        Taro.showToast({
          title: `已选择${labels[res.tapIndex]}`,
          icon: 'none',
        });
      },
    });
  };

  return (
    <View className={styles.page}>
      <View className={styles.statsSection}>
        <Text className={styles.statsTitle}>任务统计</Text>
        <View className={styles.statsGrid}>
          <View className={styles.statsCard}>
            <Text className={styles.statsCardValue}>{stats.total}</Text>
            <Text className={styles.statsCardLabel}>总任务数</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={`${styles.statsCardValue} ${styles.successColor}`}>{completionRate}%</Text>
            <Text className={styles.statsCardLabel}>完成率</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={`${styles.statsCardValue} ${styles.warningColor}`}>{stats.avgDuration || '--'}分</Text>
            <Text className={styles.statsCardLabel}>平均时长</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={`${styles.statsCardValue} ${styles.secondaryColor}`}>{stats.totalFuelConsumption || 0}吨</Text>
            <Text className={styles.statsCardLabel}>总油耗</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterBar}>
        <View className={styles.filterBtn} onClick={handleFilter}>
          <Text className={styles.filterIcon}>📅</Text>
          <Text className={styles.filterText}>全部时间</Text>
        </View>
        <View className={styles.filterBtn} onClick={handleFilter}>
          <Text className={styles.filterIcon}>🔍</Text>
          <Text className={styles.filterText}>全部状态</Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.listSection} enhanced showScrollbar={false}>
        {groupedTasks.map(([date, dateTasks]) => (
          <View key={date} className={styles.dateGroup}>
            <Text className={styles.dateLabel}>{date}</Text>
            {dateTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => handleTaskClick(task.id)}
              />
            ))}
          </View>
        ))}
      </ScrollView>

      <View className={styles.summaryBar}>
        <View className={styles.summaryItem}>
          <Text className={styles.summaryValue}>{stats.todayTotal}</Text>
          <Text className={styles.summaryLabel}>今日任务</Text>
        </View>
        <View className={styles.summaryDivider} />
        <View className={styles.summaryItem}>
          <Text className={styles.summaryValue}>{stats.completed}</Text>
          <Text className={styles.summaryLabel}>已完成</Text>
        </View>
        <View className={styles.summaryDivider} />
        <View className={styles.summaryItem}>
          <Text className={styles.summaryValue}>{stats.pending}</Text>
          <Text className={styles.summaryLabel}>待处理</Text>
        </View>
      </View>
    </View>
  );
};

export default RecordsPage;

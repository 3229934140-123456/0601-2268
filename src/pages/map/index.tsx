import React, { useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useTaskStore } from '@/store/useTaskStore';
import { mockTugs, mockBerths } from '@/data/mockTasks';
import { getTaskTypeText, formatTimeShort } from '@/utils';

const MapPage: React.FC = () => {
  const { tasks } = useTaskStore();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const activeTasks = tasks.filter(t => t.status === 'pending' || t.status === 'accepted' || t.status === 'in_progress');
  const workingTugs = mockTugs.filter(t => t.status === 'working' || t.status === 'idle');

  const getTaskPosition = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return { left: '50%', top: '50%' };
    
    const berth = task.berthTo || task.berthFrom;
    if (berth) {
      const berthIndex = mockBerths.findIndex(b => b.id === berth.id);
      const positions = [
        { left: '22%', top: '28%' },
        { left: '78%', top: '32%' },
        { left: '28%', top: '65%' },
        { left: '72%', top: '60%' },
        { left: '50%', top: '75%' },
        { left: '85%', top: '15%' },
      ];
      return positions[berthIndex] || positions[0];
    }
    return { left: '50%', top: '40%' };
  };

  const getTugPosition = (tugId: string, index: number) => {
    const positions = [
      { left: '35%', top: '42%' },
      { left: '45%', top: '38%' },
      { left: '55%', top: '45%' },
      { left: '65%', top: '40%' },
      { left: '40%', top: '55%' },
      { left: '60%', top: '50%' },
    ];
    return positions[index % positions.length];
  };

  const handleZoom = (type: 'in' | 'out') => {
    Taro.showToast({
      title: type === 'in' ? '放大地图' : '缩小地图',
      icon: 'none',
    });
  };

  const handleLocate = () => {
    Taro.showToast({
      title: '定位到当前位置',
      icon: 'none',
    });
  };

  const handleTaskClick = (taskId: string) => {
    setActiveTaskId(taskId);
  };

  const handleViewDetail = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`,
    });
  };

  return (
    <View className={styles.page}>
      <View className={styles.mapContainer}>
        <View className={styles.mapBg} />
        <View className={styles.waterPattern} />

        <View className={styles.alertBanner}>
          <Text className={styles.alertIcon}>⚠️</Text>
          <Text className={styles.alertText}>今日14:00-18:00有雷阵雨，请注意作业安全</Text>
        </View>

        <View className={classnames(styles.dockArea, styles.dock1)} />
        <View className={classnames(styles.dockArea, styles.dock2)} />
        <View className={classnames(styles.dockArea, styles.dock3)} />

        <View className={styles.anchorage}>
          <Text className={styles.anchorageText}>锚地A区</Text>
        </View>

        <View className={classnames(styles.channelLine, styles.channel1)} />
        <View className={classnames(styles.channelLine, styles.channel2)} />

        {activeTasks.map((task, index) => {
          const pos = getTaskPosition(task.id);
          return (
            <View
              key={task.id}
              className={styles.taskMarker}
              style={{ left: pos.left, top: pos.top }}
              onClick={() => handleTaskClick(task.id)}
            >
              <View className={styles.markerPin}>
                <Text className={styles.markerIcon}>⚓</Text>
              </View>
              <View className={styles.markerLabel}>
                <Text>{task.ship.name}</Text>
              </View>
            </View>
          );
        })}

        {workingTugs.map((tug, index) => {
          const pos = getTugPosition(tug.id, index);
          return (
            <View
              key={tug.id}
              className={styles.tugMarker}
              style={{ left: pos.left, top: pos.top }}
            >
              <View className={styles.tugPulse} />
              <View className={styles.tugIcon}>
                <Text>🚢</Text>
              </View>
            </View>
          );
        })}

        <View className={styles.toolBar}>
          <View className={styles.toolBtn} onClick={() => handleZoom('in')}>
            <Text className={styles.toolIcon}>➕</Text>
          </View>
          <View className={styles.toolBtn} onClick={() => handleZoom('out')}>
            <Text className={styles.toolIcon}>➖</Text>
          </View>
          <View className={styles.toolBtn} onClick={handleLocate}>
            <Text className={styles.toolIcon}>📍</Text>
          </View>
          <View className={styles.toolBtn}>
            <Text className={styles.toolIcon}>📡</Text>
          </View>
        </View>
      </View>

      <View className={styles.bottomSheet}>
        <View className={styles.sheetHeader}>
          <View className={styles.sheetHandle} />
        </View>
        <Text className={styles.sheetTitle}>进行中的任务 ({activeTasks.length})</Text>
        <ScrollView scrollX className={styles.taskCardsRow} enhanced showScrollbar={false}>
          {activeTasks.map(task => (
            <View
              key={task.id}
              className={classnames(styles.miniTaskCard, activeTaskId === task.id && styles.active)}
              onClick={() => handleViewDetail(task.id)}
            >
              <Text className={styles.miniTaskNo}>{task.taskNo}</Text>
              <Text className={styles.miniShipName}>{task.ship.name}</Text>
              <Text className={styles.miniTaskInfo}>
                {getTaskTypeText(task.type)} · {task.tugCount}艘拖轮 · {formatTimeShort(task.planTime)}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default MapPage;

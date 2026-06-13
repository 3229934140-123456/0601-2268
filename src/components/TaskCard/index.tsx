import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import StatusTag from '@/components/StatusTag';
import { getTaskTypeText, formatTimeShort } from '@/utils';
import type { Task } from '@/types/task';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  showAction?: boolean;
  actionText?: string;
  onAction?: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onClick, showAction = false, actionText, onAction }) => {
  const berthText = task.berthTo
    ? `${task.berthFrom ? task.berthFrom.name + ' → ' : ''}${task.berthTo.name}`
    : task.berthFrom?.name || '--';

  const handleAction = (e: any) => {
    e.stopPropagation();
    onAction?.();
  };

  return (
    <View className={styles.taskCard} onClick={onClick}>
      <View className={styles.cardHeader}>
        <View className={styles.taskNoRow}>
          <Text className={styles.taskNo}>{task.taskNo}</Text>
          <StatusTag status={task.status} size="sm" />
        </View>
        <View className={styles.taskType}>
          <Text className={classnames(styles.typeTag, styles[task.type])}>{getTaskTypeText(task.type)}</Text>
        </View>
      </View>

      <View className={styles.cardBody}>
        <View className={styles.shipRow}>
          <Text className={styles.shipName}>{task.ship.name}</Text>
          {task.ship.tonnage && <Text className={styles.shipInfo}>{task.ship.tonnage / 1000}万吨</Text>}
        </View>

        <View className={styles.infoRow}>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>泊位</Text>
            <Text className={styles.infoValue}>{berthText}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>拖轮</Text>
            <Text className={styles.infoValue}>{task.tugCount}艘</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>计划</Text>
            <Text className={styles.infoValue}>{formatTimeShort(task.planTime)}</Text>
          </View>
        </View>

        {task.description && (
          <View className={styles.descRow}>
            <Text className={styles.descText}>{task.description}</Text>
          </View>
        )}
      </View>

      {showAction && (
        <View className={styles.cardFooter}>
          <View className={styles.actionBtn} onClick={handleAction}>
            <Text className={styles.actionText}>{actionText || '查看详情'}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default TaskCard;

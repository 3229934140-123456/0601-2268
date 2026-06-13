import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { TaskStatus } from '@/types/task';
import { getStatusText } from '@/utils';

interface StatusTagProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
}

const StatusTag: React.FC<StatusTagProps> = ({ status, size = 'md' }) => {
  return (
    <View className={classnames(styles.statusTag, styles[status], styles[size])}>
      <Text className={styles.statusText}>{getStatusText(status)}</Text>
    </View>
  );
};

export default StatusTag;

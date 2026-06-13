import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StatCardProps {
  title: string;
  value: number | string;
  unit?: string;
  color?: 'primary' | 'success' | 'warning' | 'error' | 'secondary';
  trend?: 'up' | 'down';
  trendValue?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, unit, color = 'primary', trend, trendValue }) => {
  return (
    <View className={styles.statCard}>
      <Text className={styles.statTitle}>{title}</Text>
      <View className={styles.statValueRow}>
        <Text className={classnames(styles.statValue, styles[color])}>{value}</Text>
        {unit && <Text className={styles.statUnit}>{unit}</Text>}
      </View>
      {trend && trendValue && (
        <View className={classnames(styles.statTrend, styles[trend])}>
          <Text className={styles.trendText}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </Text>
        </View>
      )}
    </View>
  );
};

export default StatCard;

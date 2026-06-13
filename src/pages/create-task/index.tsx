import React, { useState } from 'react';
import { View, Text, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useTaskStore } from '@/store/useTaskStore';
import { mockShips, mockBerths } from '@/data/mockTasks';
import type { TaskType, Ship, Berth } from '@/types/task';

const CreateTaskPage: React.FC = () => {
  const { addTask } = useTaskStore();

  const [taskType, setTaskType] = useState<TaskType>('arrival');
  const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
  const [berthFrom, setBerthFrom] = useState<Berth | null>(null);
  const [berthTo, setBerthTo] = useState<Berth | null>(null);
  const [tugCount, setTugCount] = useState(2);
  const [planTime, setPlanTime] = useState('');
  const [description, setDescription] = useState('');

  const typeOptions: { label: string; value: TaskType }[] = [
    { label: '靠泊', value: 'arrival' },
    { label: '离泊', value: 'departure' },
    { label: '移泊', value: 'shifting' },
    { label: '其他', value: 'other' },
  ];

  const handleSelectShip = () => {
    Taro.showActionSheet({
      itemList: mockShips.map(s => s.name),
      success: (res) => {
        setSelectedShip(mockShips[res.tapIndex]);
      },
    });
  };

  const handleSelectBerth = (type: 'from' | 'to') => {
    Taro.showActionSheet({
      itemList: mockBerths.map(b => `${b.name} (${b.area})`),
      success: (res) => {
        const berth = mockBerths[res.tapIndex];
        if (type === 'from') {
          setBerthFrom(berth);
        } else {
          setBerthTo(berth);
        }
      },
    });
  };

  const handleSelectTime = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${hours}:${minutes}`;
    setPlanTime(timeStr);
    Taro.showToast({
      title: '已选择当前时间',
      icon: 'none',
    });
  };

  const handleTugCountChange = (delta: number) => {
    const newCount = tugCount + delta;
    if (newCount >= 1 && newCount <= 6) {
      setTugCount(newCount);
    }
  };

  const canSubmit = selectedShip && (berthFrom || berthTo);

  const handleSubmit = () => {
    if (!canSubmit) {
      Taro.showToast({
        title: '请填写完整信息',
        icon: 'none',
      });
      return;
    }

    addTask({
      type: taskType,
      ship: selectedShip || undefined,
      berthFrom: berthFrom || undefined,
      berthTo: berthTo || undefined,
      tugCount,
      planTime: planTime || new Date().toISOString(),
      description,
    });

    Taro.showToast({
      title: '任务创建成功',
      icon: 'success',
      duration: 1500,
    });

    setTimeout(() => {
      Taro.navigateBack();
    }, 1500);
  };

  const handleCancel = () => {
    Taro.navigateBack();
  };

  return (
    <View className={styles.page}>
      <View className={styles.formSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionIcon}>🚢</Text>
          <Text className={styles.sectionTitle}>作业类型</Text>
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>类型</Text>
          <View className={styles.typeSelector}>
            {typeOptions.map(opt => (
              <View
                key={opt.value}
                className={classnames(styles.typeOption, taskType === opt.value && styles.active)}
                onClick={() => setTaskType(opt.value)}
              >
                <Text>{opt.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.formSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionIcon}>⚓</Text>
          <Text className={styles.sectionTitle}>船舶信息</Text>
        </View>
        <View className={styles.formItem} onClick={handleSelectShip}>
          <Text className={styles.formLabel}>船舶</Text>
          {selectedShip ? (
            <View className={styles.shipCard}>
              <View style={{ textAlign: 'right' }}>
                <Text className={styles.shipName}>{selectedShip.name}</Text>
                <Text className={styles.shipDetail}>
                  {selectedShip.tonnage ? `${selectedShip.tonnage / 1000}万吨 · ` : ''}
                  {selectedShip.flag}
                </Text>
              </View>
              <Text className={styles.formArrow}>›</Text>
            </View>
          ) : (
            <>
              <Text className={classnames(styles.formValue, styles.formPlaceholder)}>请选择船舶</Text>
              <Text className={styles.formArrow}>›</Text>
            </>
          )}
        </View>
      </View>

      <View className={styles.formSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionIcon}>📍</Text>
          <Text className={styles.sectionTitle}>泊位信息</Text>
        </View>
        {(taskType === 'departure' || taskType === 'shifting') && (
          <View className={styles.formItem} onClick={() => handleSelectBerth('from')}>
            <Text className={styles.formLabel}>起始泊位</Text>
            {berthFrom ? (
              <>
                <Text className={styles.formValue}>{berthFrom.name} ({berthFrom.area})</Text>
                <Text className={styles.formArrow}>›</Text>
              </>
            ) : (
              <>
                <Text className={classnames(styles.formValue, styles.formPlaceholder)}>请选择</Text>
                <Text className={styles.formArrow}>›</Text>
              </>
            )}
          </View>
        )}
        {(taskType === 'arrival' || taskType === 'shifting' || taskType === 'other') && (
          <View className={styles.formItem} onClick={() => handleSelectBerth('to')}>
            <Text className={styles.formLabel}>
              {taskType === 'shifting' ? '目的泊位' : '作业泊位'}
            </Text>
            {berthTo ? (
              <>
                <Text className={styles.formValue}>{berthTo.name} ({berthTo.area})</Text>
                <Text className={styles.formArrow}>›</Text>
              </>
            ) : (
              <>
                <Text className={classnames(styles.formValue, styles.formPlaceholder)}>请选择</Text>
                <Text className={styles.formArrow}>›</Text>
              </>
            )}
          </View>
        )}
      </View>

      <View className={styles.formSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionIcon}>🛟</Text>
          <Text className={styles.sectionTitle}>拖轮配置</Text>
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>拖轮数量</Text>
          <View className={styles.tugCountSelector}>
            <View
              className={classnames(styles.countBtn, tugCount <= 1 && styles.disabled)}
              onClick={() => handleTugCountChange(-1)}
            >
              <Text>−</Text>
            </View>
            <Text className={styles.countValue}>{tugCount}</Text>
            <View
              className={classnames(styles.countBtn, tugCount >= 6 && styles.disabled)}
              onClick={() => handleTugCountChange(1)}
            >
              <Text>+</Text>
            </View>
          </View>
        </View>
        <View className={styles.formItem} onClick={handleSelectTime}>
          <Text className={styles.formLabel}>计划时间</Text>
          {planTime ? (
            <>
              <Text className={styles.formValue}>{planTime}</Text>
              <Text className={styles.formArrow}>›</Text>
            </>
          ) : (
            <>
              <Text className={classnames(styles.formValue, styles.formPlaceholder)}>请选择时间</Text>
              <Text className={styles.formArrow}>›</Text>
            </>
          )}
        </View>
      </View>

      <View className={styles.formSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionIcon}>📝</Text>
          <Text className={styles.sectionTitle}>任务描述</Text>
        </View>
        <View style={{ padding: '24rpx 32rpx' }}>
          <Textarea
            className={styles.textarea}
            placeholder="请输入任务描述、特殊要求等信息..."
            value={description}
            onInput={(e) => setDescription(e.detail.value)}
            maxlength={500}
            autoHeight
          />
          <Text className={styles.textareaCount}>{description.length}/500</Text>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.cancelBtn} onClick={handleCancel}>
          <Text className={styles.cancelBtnText}>取消</Text>
        </View>
        <View
          className={classnames(styles.submitBtn, !canSubmit && styles.disabled)}
          onClick={handleSubmit}
        >
          <Text className={styles.submitBtnText}>创建任务</Text>
        </View>
      </View>
    </View>
  );
};

export default CreateTaskPage;

import React, { useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useTaskStore } from '@/store/useTaskStore';
import { formatTime, getPriorityText } from '@/utils';
import type { HandoverItem } from '@/types/task';

type TabType = 'todo' | 'record';

const HandoverPage: React.FC = () => {
  const { handoverItems, handoverRecords, toggleHandoverItem, addHandoverItem } = useTaskStore();
  const [activeTab, setActiveTab] = useState<TabType>('todo');

  const pendingItems = handoverItems.filter(item => item.status === 'pending');
  const doneItems = handoverItems.filter(item => item.status === 'done');

  const handleToggleItem = (itemId: string) => {
    toggleHandoverItem(itemId);
  };

  const handleAddTodo = () => {
    Taro.showModal({
      title: '添加待办',
      editable: true,
      placeholderText: '请输入待办事项',
      success: (res) => {
        if (res.confirm && res.content) {
          addHandoverItem({
            title: res.content,
            content: '',
            priority: 'medium',
            status: 'pending',
            creator: '当前用户',
          });
          Taro.showToast({
            title: '添加成功',
            icon: 'success',
          });
        }
      },
    });
  };

  const handleHandover = () => {
    Taro.showModal({
      title: '确认交接班',
      content: `当前有 ${pendingItems.length} 项待办将移交至下一班，确认继续？`,
      confirmText: '确认交班',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({
            title: '交接班成功',
            icon: 'success',
          });
        }
      },
    });
  };

  const handleViewRecord = (recordId: string) => {
    Taro.showToast({
      title: '查看交接记录',
      icon: 'none',
    });
  };

  const renderTodoItem = (item: HandoverItem) => (
    <View key={item.id} className={styles.todoItem} onClick={() => handleToggleItem(item.id)}>
      <View className={classnames(styles.checkbox, item.status === 'done' && styles.checked)}>
        {item.status === 'done' && <Text className={styles.checkIcon}>✓</Text>}
      </View>
      <View className={styles.todoContent}>
        <View className={styles.todoHeader}>
          <Text className={classnames(styles.todoTitle, item.status === 'done' && styles.done)}>
            {item.title}
          </Text>
          <View className={classnames(styles.priorityTag, styles[item.priority])}>
            <Text>{getPriorityText(item.priority)}</Text>
          </View>
        </View>
        {item.content && (
          <Text className={classnames(styles.todoDesc, item.status === 'done' && styles.done)}>
            {item.content}
          </Text>
        )}
        <View className={styles.todoMeta}>
          <Text>创建人：{item.creator}</Text>
          <Text>{formatTime(item.createdAt)}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View className={styles.page}>
      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, activeTab === 'todo' && styles.active)}
          onClick={() => setActiveTab('todo')}
        >
          <Text className={styles.tabText}>交班待办 ({pendingItems.length})</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'record' && styles.active)}
          onClick={() => setActiveTab('record')}
        >
          <Text className={styles.tabText}>交接记录</Text>
        </View>
      </View>

      {activeTab === 'todo' && (
        <ScrollView scrollY enhanced showScrollbar={false}>
          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>待办事项</Text>
              <View className={styles.addBtn} onClick={handleAddTodo}>
                <Text className={styles.addBtnIcon}>+</Text>
                <Text className={styles.addBtnText}>添加</Text>
              </View>
            </View>

            {pendingItems.length === 0 ? (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📝</Text>
                <Text className={styles.emptyText}>暂无待办事项</Text>
              </View>
            ) : (
              pendingItems.map(item => renderTodoItem(item))
            )}
          </View>

          {doneItems.length > 0 && (
            <View className={styles.section}>
              <View className={styles.sectionHeader}>
                <Text className={styles.sectionTitle}>已完成 ({doneItems.length})</Text>
              </View>
              {doneItems.map(item => renderTodoItem(item))}
            </View>
          )}
        </ScrollView>
      )}

      {activeTab === 'record' && (
        <ScrollView scrollY enhanced showScrollbar={false}>
          <View className={styles.section}>
            {handoverRecords.length === 0 ? (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📋</Text>
                <Text className={styles.emptyText}>暂无交接记录</Text>
              </View>
            ) : (
              handoverRecords.map(record => (
                <View
                  key={record.id}
                  className={styles.recordCard}
                  onClick={() => handleViewRecord(record.id)}
                >
                  <View className={styles.recordHeader}>
                    <Text className={styles.recordTitle}>{record.shiftName}</Text>
                    <Text className={styles.recordTime}>{formatTime(record.handoverTime)}</Text>
                  </View>
                  <View className={styles.recordUsers}>
                    <View className={styles.userBadge}>
                      <View className={styles.userAvatar}>
                        <Text>{record.fromUser.charAt(0)}</Text>
                      </View>
                      <Text className={styles.userName}>{record.fromUser}</Text>
                    </View>
                    <Text className={styles.recordArrow}>→</Text>
                    <View className={styles.userBadge}>
                      <View className={styles.userAvatar}>
                        <Text>{record.toUser.charAt(0)}</Text>
                      </View>
                      <Text className={styles.userName}>{record.toUser}</Text>
                    </View>
                  </View>
                  <View className={styles.recordStats}>
                    <View className={styles.statItem}>
                      <View className={styles.statDot} />
                      <Text className={styles.statLabel}>待办：</Text>
                      <Text className={styles.statValue}>{record.items.length}项</Text>
                    </View>
                  </View>
                  {record.remark && (
                    <Text className={styles.recordRemark}>备注：{record.remark}</Text>
                  )}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}

      {activeTab === 'todo' && pendingItems.length > 0 && (
        <View className={styles.bottomBar}>
          <View className={styles.secondaryBtn}>
            <Text className={styles.secondaryBtnText}>交班备注</Text>
          </View>
          <View className={styles.primaryBtn} onClick={handleHandover}>
            <Text className={styles.primaryBtnText}>一键交接班</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default HandoverPage;

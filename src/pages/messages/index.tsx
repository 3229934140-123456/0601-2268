import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useTaskStore } from '@/store/useTaskStore';
import { formatTime, getMessageTypeText } from '@/utils';
import type { Message } from '@/types/task';

type TabType = 'all' | 'task' | 'system' | 'alert';

const tabOptions: { label: string; value: TabType }[] = [
  { label: '全部', value: 'all' },
  { label: '任务', value: 'task' },
  { label: '系统', value: 'system' },
  { label: '预警', value: 'alert' },
];

const MessagesPage: React.FC = () => {
  const { messages, markMessageRead, markAllMessagesRead } = useTaskStore();
  const [activeTab, setActiveTab] = useState<TabType>('all');

  const unreadCount = useMemo(() => {
    return messages.filter(m => !m.read).length;
  }, [messages]);

  const filteredMessages = useMemo(() => {
    if (activeTab === 'all') return messages;
    if (activeTab === 'alert') {
      return messages.filter(m => m.type === 'alert' || m.type === 'notice');
    }
    return messages.filter(m => m.type === activeTab);
  }, [messages, activeTab]);

  const getUnreadCountByType = (type: TabType) => {
    if (type === 'all') return unreadCount;
    if (type === 'alert') {
      return messages.filter(m => (m.type === 'alert' || m.type === 'notice') && !m.read).length;
    }
    return messages.filter(m => m.type === type && !m.read).length;
  };

  const getMsgIcon = (type: string) => {
    const iconMap: Record<string, string> = {
      task: '📋',
      system: '🔔',
      alert: '⚠️',
      notice: '📢',
    };
    return iconMap[type] || '📬';
  };

  const handleMessageClick = (msg: Message) => {
    markMessageRead(msg.id);
    if (msg.taskId) {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${msg.taskId}`,
      });
    } else {
      Taro.showModal({
        title: msg.title,
        content: msg.content,
        showCancel: false,
      });
    }
  };

  const handleReadAll = () => {
    if (unreadCount === 0) {
      Taro.showToast({
        title: '暂无未读消息',
        icon: 'none',
      });
      return;
    }
    Taro.showModal({
      title: '全部已读',
      content: '确定将所有消息标记为已读？',
      success: (res) => {
        if (res.confirm) {
          markAllMessagesRead();
          Taro.showToast({
            title: '已全部标记',
            icon: 'success',
          });
        }
      },
    });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.unreadCount}>
          <Text className={styles.count}>{unreadCount}</Text> 条未读
        </Text>
        <View className={styles.readAllBtn} onClick={handleReadAll}>
          <Text className={styles.readAllText}>全部已读</Text>
        </View>
      </View>

      <View className={styles.tabs}>
        {tabOptions.map(tab => {
          const count = getUnreadCountByType(tab.value);
          return (
            <View
              key={tab.value}
              className={classnames(styles.tabItem, activeTab === tab.value && styles.active)}
              onClick={() => setActiveTab(tab.value)}
            >
              <Text className={styles.tabText}>{tab.label}</Text>
              {count > 0 && (
                <View className={styles.tabBadge}>
                  <Text className={styles.tabBadgeText}>{count > 99 ? '99+' : count}</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>

      <ScrollView scrollY className={styles.messageList} enhanced showScrollbar={false}>
        {filteredMessages.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📭</Text>
            <Text className={styles.emptyTitle}>暂无消息</Text>
            <Text className={styles.emptyDesc}>有新消息会第一时间通知您</Text>
          </View>
        ) : (
          filteredMessages.map(msg => (
            <View
              key={msg.id}
              className={classnames(styles.messageItem, !msg.read && styles.unread)}
              onClick={() => handleMessageClick(msg)}
            >
              <View className={classnames(styles.msgIcon, styles[msg.type])}>
                <Text>{getMsgIcon(msg.type)}</Text>
              </View>
              <View className={styles.msgContent}>
                <View className={styles.msgHeader}>
                  <Text className={styles.msgTitle}>{msg.title}</Text>
                  {!msg.read && <View className={styles.unreadDot} />}
                </View>
                <Text className={styles.msgBody}>{msg.content}</Text>
                <View className={styles.msgTag}>
                  <Text>{getMessageTypeText(msg.type)} · {formatTime(msg.createdAt)}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default MessagesPage;
